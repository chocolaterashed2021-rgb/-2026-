export enum ReadinessLevel {
  HIGH = 'green',
  MEDIUM = 'yellow',
  LOW = 'red'
}

export interface ResiliencePillar {
  id: string;
  name: string;
  nameAr: string;
  score: number; // 0-100
  status: ReadinessLevel;
}

export interface NewsItem {
  id: string;
  title: string;
  titleAr: string;
  source: string;
  impact: string;
  impactAr: string;
  date: string;
  category: 'global' | 'local' | 'economic';
  affectedCenters?: string[]; // IDs of centers affected
  affectedPillarIds?: string[]; // IDs of resilience pillars affected
}

export interface TradeRoute {
  id: string;
  name: string;
  nameAr: string;
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  color: string[];
}

export interface RiskPoint {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  coordinates: [number, number]; // [lat, lng]
  lat?: number;
  lng?: number;
  riskLevel: ReadinessLevel;
  type?: 'weather' | 'cyber' | 'customs' | 'geopolitical';
  severity?: 'low' | 'medium' | 'high';
  impact?: string;
  impactAr?: string;
  mitigation?: string[];
  mitigationAr?: string[];
  affectedCenters?: string[];
  affectedCentersAr?: string[];
  affectedRoutes?: string[]; // IDs of trade routes affected
}

export interface CustomsCenter {
  id: string;
  name: string;
  nameAr: string;
  category: 'Sea' | 'Air' | 'Passengers' | 'Land' | 'Hatta';
  status: ReadinessLevel;
  readinessScore: number;
  currentAlert?: string;
  currentAlertAr?: string;
  lat: number;
  lng: number;
}

export interface Forecast {
  period: '24h' | '7d' | '30d';
  prediction: string;
  predictionAr: string;
  confidence: number;
}

export interface ChatMessage {
  id: string;
  sender: 'expert' | 'management' | 'director' | 'operational';
  senderName: string;
  senderNameAr: string;
  text: string;
  timestamp: string;
}

export interface CrisisRoomState {
  isActive: boolean;
  crisisId?: string;
  title?: string;
  titleAr?: string;
  level: ReadinessLevel;
  startTime?: string;
  messages: ChatMessage[];
  impactedPillarIds: string[];
  decisions: string[];
  recommendations: string[];
}

export interface LeadershipMeeting {
  id: string;
  title: string;
  titleAr: string;
  date: string;
  status: 'upcoming' | 'active' | 'completed';
  participants: string[];
  topic: string;
  topicAr: string;
}

export interface LeadershipDecision {
  id: string;
  title: string;
  titleAr: string;
  status: 'pending' | 'in_progress' | 'implemented';
  progress: number;
}

export interface LeadershipCouncilState {
  isMeetingActive: boolean;
  activeMeetingId?: string;
  meetings: LeadershipMeeting[];
  decisions: LeadershipDecision[];
  readinessIndex: number;
}

export interface LanguageStrings {
  [key: string]: {
    en: string;
    ar: string;
  };
}
