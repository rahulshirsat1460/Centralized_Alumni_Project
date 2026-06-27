import { TaskRepository } from "../repositories/taskRepository";
import { BlockchainClient } from "./blockchainClient";
import { MonitoringTask } from "../types/task";

export class MonitorService {
  private timer: NodeJS.Timeout | null = null;

  constructor(
    private readonly repository: TaskRepository,
    private readonly blockchainClient: BlockchainClient,
    private readonly intervalMs: number
  ) {}

  start(): void {
    if (this.timer) {
      return;
    }

    this.runCycle().catch((error: unknown) => {
      console.error("Initial monitoring cycle failed", error);
    });

    this.timer = setInterval(() => {
      this.runCycle().catch((error: unknown) => {
        console.error("Monitoring cycle failed", error);
      });
    }, this.intervalMs);
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async runCycle(): Promise<void> {
    const tasks = this.repository.list();

    for (const task of tasks) {
      const snapshot = await this.blockchainClient.getTaskSnapshot({
        chainId: task.chainId,
        contractAddress: task.contractAddress,
        expectedEvent: task.expectedEvent,
        eventSignature: task.eventSignature,
        checkWindowBlocks: task.checkWindowBlocks
      });

      const updatedTask = this.applySnapshot(task, snapshot.currentBlock, snapshot.latestEventBlock);
      this.repository.update(updatedTask);
    }
  }

  private applySnapshot(
    task: MonitoringTask,
    currentBlock: number,
    latestEventBlock: number | null
  ): MonitoringTask {
    const gap = latestEventBlock === null ? Number.POSITIVE_INFINITY : currentBlock - latestEventBlock;

    let status: MonitoringTask["status"] = "active";
    let health: MonitoringTask["health"] = "healthy";
    const notes: string[] = [];

    if (gap > task.checkWindowBlocks) {
      status = "stalled";
      health = "critical";
      notes.push(`No ${task.expectedEvent} event found in the expected block window.`);
    } else if (gap > Math.floor(task.checkWindowBlocks * 0.7)) {
      status = "warning";
      health = "attention";
      notes.push(`Event is aging and getting close to the monitoring threshold.`);
    } else {
      notes.push(`Task activity is within the expected block window.`);
    }

    return {
      ...task,
      status,
      health,
      lastCheckedAt: new Date().toISOString(),
      lastCheckedBlock: currentBlock,
      lastEventBlock: latestEventBlock,
      notes
    };
  }
}
