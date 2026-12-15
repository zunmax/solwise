import type { HealthStatus } from "@/lib/loanHealth";
import type { Tone } from "@/lib/tone";

export const STATUS_TONE: Record<HealthStatus, Tone> = { Liquidation: "bad", "At risk": "bad", Watch: "warn", Healthy: "good" };
