import { Campaign, Plan, Wallet } from "@matcha/shared";

export const defaultPlan: Plan = {
  id: "plan-daily-2gb",
  name: "Daily 2GB",
  planType: "hybrid",
  validityMinutes: 24 * 60,
  dataQuotaMb: 2048,
  downKbps: 10240,
  upKbps: 4096,
  concurrentSessionLimit: 1
};

export const wallets: Record<string, Wallet> = {
  "user-1": { userId: "user-1", balanceCents: 1000, currency: "USD" },
  "user-2": { userId: "user-2", balanceCents: 150, currency: "USD" }
};

export const campaigns: Campaign[] = [
  {
    id: "camp-happy-hour",
    name: "Happy Hour",
    priority: 100,
    active: true,
    stackMode: "stackable",
    bonusDataMb: 256,
    discountPercent: 10
  },
  {
    id: "camp-first-login",
    name: "First Login Exclusive",
    priority: 200,
    active: false,
    stackMode: "exclusive",
    bonusDataMb: 512
  }
];

export const activeSessionsByUser: Record<string, number> = {
  "user-1": 0,
  "user-2": 1
};
