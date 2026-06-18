export type StationStatus = 'available' | 'running' | 'paused';
export type PaymentMethod = 'Cash' | 'UPI' | 'Credit';

export interface Station {
  id: string;
  name: string;
  hourlyRate: number;
  isPerPlayer?: boolean;
  status: StationStatus;
  currentSession?: ActiveSession;
}

export interface ActiveSession {
  players: string[];
  notes?: string;
  startTime: number; // timestamp
  lastPauseTime?: number; // timestamp
  totalPausedTime: number; // in milliseconds
  elapsedSeconds: number;
}

export interface PlayerPayment {
  playerName: string;
  amount: number;
}

export interface CreditEntry {
  id: string;
  date: string; // ISO
  amount: number;
  description: string;
  type: 'debt' | 'payment';
  sessionId?: string;
}

export interface PlayerLedger {
  playerName: string;
  entries: CreditEntry[];
  totalBalance: number;
}

export interface CompletedSession {
  id: string;
  stationId: string;
  stationName: string;
  players: string[];
  payments: PlayerPayment[];
  notes?: string;
  startTime: string; // ISO string
  endTime: string; // ISO string
  durationMinutes: number;
  revenue: number;
  paymentMethod: PaymentMethod;
}

export const STATIONS_CONFIG: Omit<Station, 'status'>[] = [
  { id: 'pool-table', name: 'Pool Table', hourlyRate: 150 },
  { id: 'snooker-1', name: 'Snooker 1', hourlyRate: 200 },
  { id: 'snooker-2', name: 'Snooker 2', hourlyRate: 200 },
  { id: 'ps5-1', name: 'PS5 1', hourlyRate: 80, isPerPlayer: true },
  { id: 'ps5-2', name: 'PS5 2', hourlyRate: 80, isPerPlayer: true },
  { id: 'g29-sim', name: 'G29 Racing Simulator', hourlyRate: 150 },
  { id: 'vr-station', name: 'VR Station', hourlyRate: 300 },
];
