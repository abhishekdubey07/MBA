import type { CivicComplaint, ComplaintStatus, ImpactLevel, ProblemCategory } from '../types/civic';

export const BASIC_REWARD_INR = 0;
export const HIGH_IMPACT_REWARD_INR = 100;
export const DUPLICATE_RADIUS_METERS = 150;

export const WORKFLOW_STEPS: { step: number; status: ComplaintStatus; key: string }[] = [
  { step: 1, status: 'reported', key: 'step1' },
  { step: 2, status: 'reported', key: 'step2' },
  { step: 3, status: 'admin_verified', key: 'step3' },
  { step: 4, status: 'assigned', key: 'step4' },
  { step: 5, status: 'in_progress', key: 'step5' },
  { step: 6, status: 'resolved', key: 'step6' },
  { step: 7, status: 'citizen_verified', key: 'step7' },
  { step: 8, status: 'rewarded', key: 'step8' },
];

/**
 * Computes great-circle distance between two GPS coordinates in meters using the Haversine formula.
 */
export function haversineDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Detects potential duplicate civic complaints within radiusMeters sharing the same category
 * that are not yet rejected or rewarded.
 */
export function detectDuplicateComplaint(
  candidate: { lat: number; lng: number; category: ProblemCategory; title?: string },
  existing: Pick<CivicComplaint, 'id' | 'ticketNumber' | 'lat' | 'lng' | 'category' | 'status' | 'title'>[],
  radiusMeters: number = DUPLICATE_RADIUS_METERS
): { isDuplicate: boolean; matchedComplaintId?: string; matchedTicket?: string; distanceMeters?: number } {
  let closest: { id: string; ticketNumber: string; distance: number } | null = null;

  for (const item of existing) {
    if (item.status === 'rejected' || item.status === 'rewarded') continue;
    if (item.category !== candidate.category) continue;
    const distance = haversineDistanceMeters(candidate.lat, candidate.lng, item.lat, item.lng);
    if (distance <= radiusMeters && (!closest || distance < closest.distance)) {
      closest = { id: item.id, ticketNumber: item.ticketNumber, distance: Math.round(distance) };
    }
  }

  if (closest) {
    return {
      isDuplicate: true,
      matchedComplaintId: closest.id,
      matchedTicket: closest.ticketNumber,
      distanceMeters: closest.distance,
    };
  }
  return { isDuplicate: false };
}

/**
 * Calculates eligible reward amount in INR subject to verification, duplicate check, and pool funds.
 */
export function calculateEligibleReward(params: {
  impactLevel: ImpactLevel;
  citizenVerified: boolean;
  duplicateFlag: boolean;
  remainingPoolInr: number;
}): { eligible: boolean; amount: number; reason: string } {
  if (params.duplicateFlag) {
    return { eligible: false, amount: 0, reason: 'Duplicate complaint flagged by fraud prevention.' };
  }
  if (!params.citizenVerified) {
    return { eligible: false, amount: 0, reason: 'Awaiting citizen verification of resolution.' };
  }
  const amount = params.impactLevel === 'high' ? HIGH_IMPACT_REWARD_INR : BASIC_REWARD_INR;
  if (params.remainingPoolInr < amount) {
    return { eligible: false, amount: 0, reason: 'Insufficient available reward pool funding.' };
  }
  return {
    eligible: true,
    amount,
    reason:
      params.impactLevel === 'high'
        ? 'High-impact verified civic contribution'
        : 'Verified basic civic complaint',
  };
}

/**
 * Maps a complaint status to its canonical 1-8 workflow step number.
 */
export function statusToWorkflowStep(status: ComplaintStatus): number {
  switch (status) {
    case 'reported':
      return 2;
    case 'admin_verified':
      return 3;
    case 'assigned':
      return 4;
    case 'in_progress':
      return 5;
    case 'resolved':
      return 6;
    case 'citizen_verified':
      return 7;
    case 'rewarded':
      return 8;
    case 'rejected':
    default:
      return 1;
  }
}

/**
 * Validates allowed workflow transitions to enforce accountability and prevent step skipping.
 */
export function canTransitionComplaintStatus(
  from: ComplaintStatus,
  to: ComplaintStatus,
  role: 'citizen' | 'volunteer' | 'admin'
): boolean {
  if (from === to) return false;
  if (role === 'admin') {
    if (to === 'rejected') return true;
    const allowed: Record<ComplaintStatus, ComplaintStatus[]> = {
      reported: ['admin_verified', 'assigned', 'rejected'],
      admin_verified: ['assigned', 'in_progress', 'rejected'],
      assigned: ['in_progress', 'resolved', 'rejected'],
      in_progress: ['resolved', 'rejected'],
      resolved: ['citizen_verified', 'rewarded', 'in_progress'],
      citizen_verified: ['rewarded'],
      rewarded: [],
      rejected: ['admin_verified'],
    };
    return allowed[from]?.includes(to) ?? false;
  }
  if (role === 'volunteer') {
    if (from === 'assigned' && to === 'in_progress') return true;
    if (from === 'in_progress' && to === 'resolved') return true;
    return false;
  }
  if (role === 'citizen') {
    return from === 'resolved' && to === 'citizen_verified';
  }
  return false;
}

/**
 * Generates a readable municipal ticket ID for Ambernath complaints.
 */
export function generateTicketNumber(sequenceHint?: number): string {
  const year = new Date().getFullYear();
  const suffix =
    typeof sequenceHint === 'number'
      ? String(sequenceHint).padStart(4, '0')
      : String(Math.floor(1000 + Math.random() * 9000));
  return `MBA-${year}-${suffix}`;
}

/**
 * Aggregates complaint records by ward for Recharts area-wise performance dashboards.
 */
export function aggregateByWard(complaints: Pick<CivicComplaint, 'ward' | 'status' | 'rewardAmount' | 'rewardStatus'>[]) {
  const buckets: Record<string, { ward: string; shortWard: string; total: number; resolved: number; pending: number; rewards: number }> = {};

  for (const c of complaints) {
    const key = c.ward || 'Unknown Ward';
    if (!buckets[key]) {
      const shortWard = key.split(' - ')[0] || key.slice(0, 12);
      buckets[key] = { ward: key, shortWard, total: 0, resolved: 0, pending: 0, rewards: 0 };
    }
    buckets[key].total += 1;
    if (c.status === 'resolved' || c.status === 'citizen_verified' || c.status === 'rewarded') {
      buckets[key].resolved += 1;
    } else if (c.status !== 'rejected') {
      buckets[key].pending += 1;
    }
    if (c.rewardStatus === 'approved') {
      buckets[key].rewards += c.rewardAmount;
    }
  }

  return Object.values(buckets).sort((a, b) => b.total - a.total);
}

/**
 * Aggregates complaint records by problem category for analytics charts.
 */
export function aggregateByCategory(complaints: Pick<CivicComplaint, 'category'>[]) {
  const counts: Record<string, number> = {};
  for (const c of complaints) {
    counts[c.category] = (counts[c.category] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);
}
