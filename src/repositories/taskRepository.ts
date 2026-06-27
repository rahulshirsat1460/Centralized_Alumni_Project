import Database from "better-sqlite3";
import { CreateTaskInput, MonitoringTask } from "../types/task";

const taskId = () => `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export class TaskRepository {
  constructor(
    private readonly database: Database.Database,
    private readonly mapRowToTask: (row: Record<string, unknown>) => MonitoringTask
  ) {}

  list(): MonitoringTask[] {
    const rows = this.database
      .prepare("SELECT * FROM tasks ORDER BY updated_at DESC, created_at DESC")
      .all() as Record<string, unknown>[];

    return rows.map(this.mapRowToTask);
  }

  getOverview() {
    const tasks = this.list();

    return {
      totals: {
        all: tasks.length,
        healthy: tasks.filter((task) => task.health === "healthy").length,
        attention: tasks.filter((task) => task.health === "attention").length,
        critical: tasks.filter((task) => task.health === "critical").length
      },
      chains: Array.from(
        tasks.reduce((map, task) => {
          map.set(task.chainId, (map.get(task.chainId) ?? 0) + 1);
          return map;
        }, new Map<number, number>())
      ).map(([chainId, count]) => ({ chainId, tasks: count })),
      lastUpdatedAt: new Date().toISOString()
    };
  }

  getById(id: string): MonitoringTask | undefined {
    const row = this.database.prepare("SELECT * FROM tasks WHERE id = ?").get(id) as
      | Record<string, unknown>
      | undefined;

    return row ? this.mapRowToTask(row) : undefined;
  }

  create(input: CreateTaskInput): MonitoringTask {
    const now = new Date().toISOString();
    const task: MonitoringTask = {
      id: taskId(),
      name: input.name,
      chainId: input.chainId,
      contractAddress: input.contractAddress,
      expectedEvent: input.expectedEvent,
      eventSignature: input.eventSignature || `${input.expectedEvent}()`,
      checkWindowBlocks: input.checkWindowBlocks,
      status: "active",
      health: "healthy",
      lastCheckedAt: null,
      lastCheckedBlock: null,
      lastEventBlock: null,
      notes: ["Task created via API"],
      createdAt: now,
      updatedAt: now
    };

    this.database
      .prepare(`
        INSERT INTO tasks (
          id, name, chain_id, contract_address, expected_event, event_signature,
          check_window_blocks, status, health, last_checked_at, last_checked_block,
          last_event_block, notes, created_at, updated_at
        ) VALUES (
          @id, @name, @chain_id, @contract_address, @expected_event, @event_signature,
          @check_window_blocks, @status, @health, @last_checked_at, @last_checked_block,
          @last_event_block, @notes, @created_at, @updated_at
        )
      `)
      .run({
        id: task.id,
        name: task.name,
        chain_id: task.chainId,
        contract_address: task.contractAddress,
        expected_event: task.expectedEvent,
        event_signature: task.eventSignature,
        check_window_blocks: task.checkWindowBlocks,
        status: task.status,
        health: task.health,
        last_checked_at: task.lastCheckedAt,
        last_checked_block: task.lastCheckedBlock,
        last_event_block: task.lastEventBlock,
        notes: JSON.stringify(task.notes),
        created_at: task.createdAt,
        updated_at: task.updatedAt
      });

    return task;
  }

  update(task: MonitoringTask): MonitoringTask {
    const nextTask: MonitoringTask = {
      ...task,
      updatedAt: new Date().toISOString()
    };

    this.database
      .prepare(`
        UPDATE tasks
        SET
          name = @name,
          chain_id = @chain_id,
          contract_address = @contract_address,
          expected_event = @expected_event,
          event_signature = @event_signature,
          check_window_blocks = @check_window_blocks,
          status = @status,
          health = @health,
          last_checked_at = @last_checked_at,
          last_checked_block = @last_checked_block,
          last_event_block = @last_event_block,
          notes = @notes,
          updated_at = @updated_at
        WHERE id = @id
      `)
      .run({
        id: nextTask.id,
        name: nextTask.name,
        chain_id: nextTask.chainId,
        contract_address: nextTask.contractAddress,
        expected_event: nextTask.expectedEvent,
        event_signature: nextTask.eventSignature,
        check_window_blocks: nextTask.checkWindowBlocks,
        status: nextTask.status,
        health: nextTask.health,
        last_checked_at: nextTask.lastCheckedAt,
        last_checked_block: nextTask.lastCheckedBlock,
        last_event_block: nextTask.lastEventBlock,
        notes: JSON.stringify(nextTask.notes),
        updated_at: nextTask.updatedAt
      });

    return nextTask;
  }
}
