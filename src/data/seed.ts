import { MonitoringTask } from "../types/task";

export const seedTasks: MonitoringTask[] = [
  {
    id: "task-1",
    name: "Escrow Release Watcher",
    chainId: 11155111,
    contractAddress: "0x1234567890abcdef1234567890abcdef12345678",
    expectedEvent: "FundsReleased",
    eventSignature: "FundsReleased(address,uint256)",
    checkWindowBlocks: 120,
    status: "active",
    health: "healthy",
    lastCheckedAt: null,
    lastCheckedBlock: null,
    lastEventBlock: null,
    notes: ["Seed task for monitoring demo"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "task-2",
    name: "Validator Reward Checker",
    chainId: 11155111,
    contractAddress: "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd",
    expectedEvent: "RewardDistributed",
    eventSignature: "RewardDistributed(address,uint256)",
    checkWindowBlocks: 64,
    status: "active",
    health: "healthy",
    lastCheckedAt: null,
    lastCheckedBlock: null,
    lastEventBlock: null,
    notes: ["Tracks recent reward distribution activity"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];
