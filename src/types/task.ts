export type TaskStatus = "active" | "warning" | "stalled";

export type TaskHealth = "healthy" | "attention" | "critical";

export interface MonitoringTask {
  id: string;
  name: string;
  chainId: number;
  contractAddress: string;
  expectedEvent: string;
  eventSignature: string;
  checkWindowBlocks: number;
  status: TaskStatus;
  health: TaskHealth;
  lastCheckedAt: string | null;
  lastCheckedBlock: number | null;
  lastEventBlock: number | null;
  notes: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskInput {
  name: string;
  chainId: number;
  contractAddress: string;
  expectedEvent: string;
  eventSignature?: string;
  checkWindowBlocks: number;
}
