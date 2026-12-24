import React, { useState, useCallback, useEffect } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMap,
  type MapMouseEvent,
} from '@vis.gl/react-google-maps';
import { MapPin, ArrowUpRight, AlertCircle, LocateFixed, Loader2 } from 'lucide-react';
import { AMBERNATH_CENTER, type CivicComplaint, type LanguageCode, type ProblemCategory } from '../types/civic';
import { TRANSLATIONS } from '../i18n/translations';

const CATEGORY_PIN_COLOR: Record<ProblemCategory, { bg: string; glyph: string }> = {
  roads: { bg: '#EA580C', glyph: '#FFFFFF' },
  garbage: { bg: '#15803D', glyph: '#FFFFFF' },
  water: { bg: '#0284C7', glyph: '#FFFFFF' },
  streetlights: { bg: '#CA8A04', glyph: '#FFFFFF' },
  drainage: { bg: '#475569', glyph: '#FFFFFF' },
  electricity: { bg: '#B91C1C', glyph: '#FFFFFF' },
  safety: { bg: '#0F2C59', glyph: '#FFFFFF' },
  other: { bg: '#64748B', glyph: '#FFFFFF' },
};

export interface LiveMapLocation {
  lat: number;
  lng: number;
  accuracy?: number;
}

interface MapViewportControllerProps {
  target: LiveMapLocation | null;
  zoom?: number;
}

const MapViewportController: React.FC<MapViewportControllerProps> = ({ target, zoom }) => {
  const map = useMap();

  useEffect(() => {
    if (!map || !target) return;
    map.panTo({ lat: target.lat, lng: target.lng });
    if (zoom && (map.getZoom() || 0) < zoom) {
      map.setZoom(zoom);
    }
  }, [map, target?.lat, target?.lng, zoom]);

  return null;
};

interface CivicMapProps {
  complaints: CivicComplaint[];
  language: LanguageCode;
  heightClass?: string;
  selectedPin?: { lat: number; lng: number } | null;
  liveLocation?: LiveMapLocation | null;
  trackingActive?: boolean;
  followLiveUser?: boolean;
  onToggleLiveTracking?: () => void;
  pickerMode?: boolean;
  onPickLocation?: (coords: { lat: number; lng: number }) => void;
  onSelectComplaint?: (complaint: CivicComplaint) => void;
}

export const CivicMap: React.FC<CivicMapProps> = ({
  complaints,
  language,
  heightClass = 'h-[440px]',
  selectedPin,
  liveLocation = null,
  trackingActive = false,
  followLiveUser = false,
  onToggleLiveTracking,
  pickerMode = false,
  onPickLocation,
  onSelectComplaint,
}) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mapFailed, setMapFailed] = useState(false);
  const t = TRANSLATIONS[language];
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const activeComplaint = complaints.find((c) => c.id === activeId) || null;

  const handleMapClick = useCallback(
    (event: MapMouseEvent) => {
      if (!pickerMode || !onPickLocation) return;
      const latLng = event.detail.latLng;
      if (latLng) {
        onPickLocation({ lat: latLng.lat, lng: latLng.lng });
      }
    },
    [pickerMode, onPickLocation]
  );

  const panTarget: LiveMapLocation | null =
    followLiveUser && liveLocation
      ? liveLocation
      : pickerMode && selectedPin
        ? selectedPin
        : null;

  if (!apiKey || mapFailed) {
    return (
      <div className={`w-full ${heightClass} rounded-xl border border-slate-200 bg-slate-50 flex flex-col items-center justify-center p-6 text-center`}>
        <div className="w-11 h-11 rounded-full bg-blue-50 text-[#0F2C59] flex items-center justify-center mb-3">
          <AlertCircle className="w-5 h-5" />
        </div>
        <p className="text-sm font-semibold text-slate-900 mb-1">Interactive Google Map Preview Unavailable</p>
        <p className="text-xs text-slate-600 max-w-md mb-4">
          Configure <span className="font-mono-tabular">VITE_GOOGLE_MAPS_API_KEY</span> to render live interactive pins across Ambernath wards.
        </p>
        {liveLocation && (
          <p className="text-xs font-mono-tabular text-[#0F2C59] bg-white border border-slate-200 rounded-lg px-3 py-1.5 mb-4">
            Live GPS: {liveLocation.lat.toFixed(6)}, {liveLocation.lng.toFixed(6)}
            {typeof liveLocation.accuracy === 'number' ? ` (±${liveLocation.accuracy}m)` : ''}
          </p>
        )}
        <div className="flex flex-wrap justify-center gap-2 max-w-lg">
          {complaints.slice(0, 5).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectComplaint?.(c)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 hover:border-[#0F2C59] cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-[#EA580C]" />
              {c.ticketNumber} · {c.ward.split(' - ')[0]}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-slate-200 bg-slate-100`}>
      <APIProvider
        apiKey={apiKey}
        language="en"
        region="IN"
        onError={() => setMapFailed(true)}
      >
        <GoogleMap
          style={{ width: '100%', height: '100%' }}
          defaultCenter={liveLocation || selectedPin || AMBERNATH_CENTER}
          defaultZoom={pickerMode ? 15 : 13}
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          gestureHandling="greedy"
          streetViewControl={false}
          mapTypeControl={false}
          fullscreenControl={true}
          onClick={handleMapClick}
        >
          <MapViewportController target={panTarget} zoom={followLiveUser ? 16 : undefined} />

          {/* Live User GPS Blue Marker with Accuracy Pulse */}
          {liveLocation && (
            <AdvancedMarker
              position={{ lat: liveLocation.lat, lng: liveLocation.lng }}
              title="Your live GPS location"
              zIndex={999}
            >
              <div className="relative flex items-center justify-center">
                <span className="absolute w-10 h-10 rounded-full bg-blue-500/25 animate-ping" />
                <span className="absolute w-7 h-7 rounded-full bg-blue-500/20 border border-blue-500/40" />
                <span className="relative w-4 h-4 rounded-full bg-[#2563EB] border-2 border-white shadow-md" />
              </div>
            </AdvancedMarker>
          )}

          {pickerMode && selectedPin && (
            <AdvancedMarker position={selectedPin} title="Selected complaint location">
              <Pin background="#0F2C59" glyphColor="#FFFFFF" borderColor="#EA580C" scale={1.2} />
            </AdvancedMarker>
          )}

          {!pickerMode &&
            complaints.map((complaint) => {
              const colors = CATEGORY_PIN_COLOR[complaint.category] || CATEGORY_PIN_COLOR.other;
              const isResolved =
                complaint.status === 'resolved' ||
                complaint.status === 'citizen_verified' ||
                complaint.status === 'rewarded';
              return (
                <AdvancedMarker
                  key={complaint.id}
                  position={{ lat: complaint.lat, lng: complaint.lng }}
                  title={complaint.title}
                  onClick={() => setActiveId(complaint.id)}
                >
                  <Pin
                    background={isResolved ? '#047857' : colors.bg}
                    glyphColor={colors.glyph}
                    borderColor="#FFFFFF"
                    scale={activeId === complaint.id ? 1.2 : 1}
                  />
                </AdvancedMarker>
              );
            })}

          {!pickerMode && activeComplaint && (
            <InfoWindow
              position={{ lat: activeComplaint.lat, lng: activeComplaint.lng }}
              onCloseClick={() => setActiveId(null)}
            >
              <div className="max-w-[240px] p-1 text-slate-900">
                <p className="text-[11px] font-mono-tabular text-slate-500 mb-0.5">
                  {activeComplaint.ticketNumber} · {t.statuses[activeComplaint.status]}
                </p>
                <p className="text-sm font-semibold leading-snug mb-1">{activeComplaint.title}</p>
                <p className="text-xs text-slate-600 mb-2">
                  {t.categories[activeComplaint.category]} · {activeComplaint.ward.split(' - ')[0]}
                </p>
                {onSelectComplaint && (
                  <button
                    type="button"
                    onClick={() => onSelectComplaint(activeComplaint)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F2C59] hover:text-[#EA580C] cursor-pointer"
                  >
                    {t.trackBtn}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </APIProvider>

      {/* Optional Floating Live GPS Toggle */}
      {onToggleLiveTracking && (
        <button
          type="button"
          onClick={onToggleLiveTracking}
          className={`absolute bottom-4 left-4 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold shadow-md border transition-colors cursor-pointer ${
            trackingActive
              ? 'bg-[#2563EB] border-blue-700 text-white'
              : 'bg-white border-slate-200 text-[#0F2C59] hover:bg-slate-50'
          }`}
        >
          {trackingActive && !liveLocation ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <LocateFixed className="w-3.5 h-3.5" />
          )}
          {trackingActive ? 'Live GPS On' : 'Track My GPS'}
        </button>
      )}
    </div>
  );
};
