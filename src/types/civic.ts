export type LanguageCode = 'en' | 'hi' | 'mr';

export type UserRole = 'citizen' | 'volunteer' | 'admin';

export type ProblemCategory =
  | 'roads'
  | 'garbage'
  | 'water'
  | 'streetlights'
  | 'drainage'
  | 'electricity'
  | 'safety'
  | 'other';

export type ComplaintStatus =
  | 'reported'
  | 'admin_verified'
  | 'assigned'
  | 'in_progress'
  | 'resolved'
  | 'citizen_verified'
  | 'rewarded'
  | 'rejected';

export type ImpactLevel = 'basic' | 'high';

export type RewardStatus = 'pending' | 'eligible' | 'approved' | 'rejected';

export interface UserProfile {
  uid: string;
  displayName: string;
  role: UserRole;
  ward: string;
  language: LanguageCode;
  walletBalance: number;
  totalPoints: number;
  volunteerStatus: 'none' | 'pending' | 'approved';
  phoneMasked?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CivicComplaint {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  category: ProblemCategory;
  ward: string;
  landmark: string;
  lat: number;
  lng: number;
  status: ComplaintStatus;
  workflowStep: number; // 1..8
  impactLevel: ImpactLevel;
  rewardAmount: number; // 0 to 100
  rewardStatus: RewardStatus;
  beforePhotoUrl?: string;
  inspectionPhotoUrl?: string;
  afterPhotoUrl?: string;
  reporterUid: string;
  reporterName: string;
  assignedDepartment?: string;
  assignedVolunteerUid?: string;
  assignedVolunteerName?: string;
  resolutionNote?: string;
  citizenVerified: boolean;
  duplicateFlag: boolean;
  duplicateOfId?: string;
  isPublic: boolean;
  isDemo: boolean;
  createdAtIso?: string;
  updatedAtIso?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FieldVerification {
  id: string;
  complaintId: string;
  volunteerUid: string;
  volunteerName: string;
  type: 'inspection' | 'completion';
  notes: string;
  photoUrl?: string;
  gpsLat?: number;
  gpsLng?: number;
  verified: boolean;
  createdAt?: unknown;
}

export interface RewardTransaction {
  id: string;
  userId: string;
  userName?: string;
  complaintId: string;
  ticketNumber: string;
  amount: number;
  type: 'basic_complaint' | 'high_impact' | 'volunteer_bonus';
  status: 'pending' | 'approved' | 'rejected';
  reason: string;
  approvedBy?: string;
  createdAtIso?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VolunteerApplication {
  id: string;
  userId: string;
  fullName: string;
  ward: string;
  availability: string;
  skills?: string;
  motivation: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AppPublicMeta {
  rewardPoolTotal: number;
  rewardPoolDistributed: number;
  activeVolunteersCount: number;
  seeded: boolean;
}

export type AppPage =
  | 'home'
  | 'about'
  | 'report'
  | 'explore'
  | 'track'
  | 'volunteer'
  | 'citizen'
  | 'admin'
  | 'rewards'
  | 'contact'
  | 'auth';

export const PROBLEM_CATEGORIES: ProblemCategory[] = [
  'roads',
  'garbage',
  'water',
  'streetlights',
  'drainage',
  'electricity',
  'safety',
  'other',
];

export const AMBERNATH_WARDS: string[] = [
  'Ward 1 - Ambernath West North',
  'Ward 2 - Ambernath West Station',
  'Ward 3 - Pale Gaon & Shiv Mandir East',
  'Ward 4 - Morivali & Ambernath East',
  'Ward 5 - MIDC & Anand Nagar',
  'Ward 6 - Kansai & Navare Nagar',
  'Ward 7 - Khuntavali (West)',
  'Ward 8 - Kohoj Gaon (West)',
  'Ward 9 - New Balaji Nagar (West)',
  'Ward 10 - Bhendipada (West)',
  'Ward 11 - Netaji Nagar (West)',
  'Ward 12 - Buwa Pada (West)',
  'Ward 13 - Shastri Nagar (West)',
  'Ward 14 - Ordnance Estate (West)',
  'Ward 15 - Wimco Naka (West)',
  'Ward 16 - Kansai Gaon (East)',
  'Ward 17 - Shivaji Nagar (East)',
  'Ward 18 - Gaondevi (East)',
  'Ward 19 - Additional MIDC (East)',
  'Ward 20 - Chikhloli (East)',
  'Ward 21 - Jambhul (East)',
  'Ward 22 - Buwapur (East)',
  'Ward 23 - Kakadai (East)',
  'Ward 24 - Vadavali (East)',
  'Ward 25 - Vadol (East)',
  'Ward 26 - Ambernath East Station',
  'Ward 27 - Subhash Tekdi (East)',
  'Ward 28 - Palegaon Industrial (East)',
];

export const MUNICIPAL_DEPARTMENTS: string[] = [
  'Public Works & Roads',
  'Sanitation & Solid Waste',
  'Water Supply Engineering',
  'Electrical & Street Lighting',
  'Storm Water & Drainage',
  'Public Safety & Vigilance',
  'General Civic Cell',
];

export const AMBERNATH_CENTER = { lat: 19.2089, lng: 73.1865 };
