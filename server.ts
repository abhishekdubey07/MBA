import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Basic security headers & JSON body cap
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'MISSION BADLEGA Ambernath API',
    timestamp: new Date().toISOString(),
  });
});

// Server-side reverse geocoding proxy (avoids browser CORS CF1 and keeps REST calls off client)
app.post('/api/geocode/reverse', async (req, res) => {
  try {
    const lat = Number(req.body?.lat);
    const lng = Number(req.body?.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({ error: 'Valid latitude and longitude are required.' });
    }

    const apiKey = process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      return res.json({
        formattedAddress: `Ambernath Civic Zone (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
        wardHint: inferAmbernathWard(lat, lng),
        source: 'coordinates',
      });
    }

    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${encodeURIComponent(
      String(lat)
    )},${encodeURIComponent(String(lng))}&region=in&key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(url);
    if (response.status === 429) {
      return res.status(429).json({
        error: 'RESOURCE_EXHAUSTED',
        message: 'Geocoding quota reached.',
      });
    }
    const data = await response.json();
    if (data?.status === 'OVER_QUERY_LIMIT' || data?.error?.status === 'RESOURCE_EXHAUSTED') {
      return res.status(429).json({
        error: 'RESOURCE_EXHAUSTED',
        message: 'Geocoding quota reached.',
      });
    }

    const first = data?.results?.[0];
    if (!first) {
      return res.json({
        formattedAddress: `Ambernath (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
        wardHint: inferAmbernathWard(lat, lng),
        source: 'coordinates',
      });
    }

    return res.json({
      formattedAddress: String(first.formatted_address || ''),
      wardHint: inferAmbernathWard(lat, lng),
      source: 'google_geocoding',
    });
  } catch (err) {
    console.error('Reverse geocode proxy error:', err instanceof Error ? err.message : String(err));
    return res.status(502).json({ error: 'Unable to resolve address right now.' });
  }
});

// Server-side monthly CSV report export (strictly formats sanitized user-submitted complaint rows)
app.post('/api/reports/monthly-csv', (req, res) => {
  const rows = Array.isArray(req.body?.complaints) ? req.body.complaints.slice(0, 500) : null;
  if (!rows) {
    return res.status(400).json({ error: 'Complaints array is required.' });
  }

  const escapeCsv = (val: unknown): string => {
    const str = String(val ?? '').replace(/\r?\n/g, ' ').trim();
    // Prevent CSV formula injection
    const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${safe.replace(/"/g, '""')}"`;
  };

  const headers = [
    'Ticket Number',
    'Title',
    'Category',
    'Ward',
    'Status',
    'Workflow Step',
    'Impact Level',
    'Reward INR',
    'Reward Status',
    'Assigned Department',
    'Duplicate Flag',
  ];

  const lines = [headers.join(',')];
  for (const row of rows) {
    lines.push(
      [
        escapeCsv(row.ticketNumber),
        escapeCsv(row.title),
        escapeCsv(row.category),
        escapeCsv(row.ward),
        escapeCsv(row.status),
        escapeCsv(row.workflowStep),
        escapeCsv(row.impactLevel),
        escapeCsv(row.rewardAmount),
        escapeCsv(row.rewardStatus),
        escapeCsv(row.assignedDepartment || 'Unassigned'),
        escapeCsv(row.duplicateFlag ? 'Yes' : 'No'),
      ].join(',')
    );
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="ambernath-civic-monthly-report.csv"');
  return res.send(lines.join('\n'));
});

function inferAmbernathWard(lat: number, lng: number): string {
  // Approximate Ambernath civic zone grouping (West vs East of railway line, North/South)
  if (lng < 73.186) {
    return lat > 19.209 ? 'Ward 1 - Ambernath West North' : 'Ward 2 - Ambernath West Station';
  }
  if (lat > 19.212) {
    return 'Ward 3 - Pale Gaon & Shiv Mandir East';
  }
  if (lat < 19.198) {
    return 'Ward 5 - MIDC & Anand Nagar';
  }
  return 'Ward 4 - Morivali & Ambernath East';
}

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      plugins: [
        {
          name: 'disable-hmr-websocket',
          enforce: 'post',
          transform(code, id) {
            if (id.includes('vite/dist/client/client.mjs')) {
              return code
                .replace(
                  'transport.connect(createHMRHandler(handleMessage));',
                  '/* HMR WebSocket disabled in proxy preview */'
                )
                .replace(
                  'else throw new SendBeforeConnectError("send was called before connect");',
                  'else return;'
                );
            }
            return null;
          },
        },
      ],
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, '..', 'dist');
    const fallbackDist = path.resolve(__dirname);
    const staticDir = fs.existsSync(path.join(distDir, 'index.html')) ? distDir : fallbackDist;
    app.use(express.static(staticDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(staticDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MISSION BADLEGA Ambernath running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
