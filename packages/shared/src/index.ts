export type PlanType = "time" | "data" | "speed" | "unlimited" | "hybrid";

export type Role = "admin" | "agent" | "cashier" | "user";

export interface AccessRequest {
  username: string;
  password?: string;
  mac: string;
  ip: string;
  nasId: string;
  apId?: string;
  calledStationId?: string;
  timestamp: string;
}

export interface AccessDecision {
  decision: "ACCEPT" | "REJECT";
  reasonCode?: string;
  message?: string;
  sessionTimeoutSec?: number;
  idleTimeoutSec?: number;
  rateLimit?: { downKbps: number; upKbps: number };
  quota?: { remainingMb: number };
  disconnectOnExhaust?: boolean;
  contextId?: string;
}

export interface SessionUsage {
  sessionId: string;
  bytesUp: number;
  bytesDown: number;
  durationSeconds: number;
  userId?: string;
}

export interface Plan {
  id: string;
  name: string;
  planType: PlanType;
  validityMinutes: number;
  dataQuotaMb: number;
  downKbps: number;
  upKbps: number;
  concurrentSessionLimit: number;
}

export interface Wallet {
  userId: string;
  balanceCents: number;
  currency: "USD";
}

export interface Campaign {
  id: string;
  name: string;
  priority: number;
  active: boolean;
  stackMode: "exclusive" | "stackable";
  bonusDataMb?: number;
  discountPercent?: number;
}

export interface ActiveSession {
  sessionId: string;
  userId: string;
  mac: string;
  nasId: string;
  startedAt: string;
}
