import fs from "fs";
import path from "path";
import Database from "better-sqlite3";
import { seedTasks } from "../data/seed";
import { MonitoringTask } from "../types/task";

const mapRowToTask = (row: Record<string, unknown>): MonitoringTask => ({
  id: String(row.id),
  name: String(row.name),
  chainId: Number(row.chain_id),
  contractAddress: String(row.contract_address),
  expectedEvent: String(row.expected_event),
  eventSignature: String(row.event_signature),
  checkWindowBlocks: Number(row.check_window_blocks),
  status: row.status as MonitoringTask["status"],
  health: row.health as MonitoringTask["health"],
  lastCheckedAt: row.last_checked_at ? String(row.last_checked_at) : null,
  lastCheckedBlock: row.last_checked_block === null ? null : Number(row.last_checked_block),
  lastEventBlock: row.last_event_block === null ? null : Number(row.last_event_block),
  notes: JSON.parse(String(row.notes)),
  createdAt: String(row.created_at),
  updatedAt: String(row.updated_at)
});

export const createDatabase = (databasePath: string) => {
  const resolvedPath = path.resolve(process.cwd(), databasePath);
  fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });

  const database = new Database(resolvedPath);
  database.pragma("journal_mode = WAL");

  database.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      chain_id INTEGER NOT NULL,
      contract_address TEXT NOT NULL,
      expected_event TEXT NOT NULL,
      event_signature TEXT NOT NULL,
      check_window_blocks INTEGER NOT NULL,
      status TEXT NOT NULL,
      health TEXT NOT NULL,
      last_checked_at TEXT,
      last_checked_block INTEGER,
      last_event_block INTEGER,
      notes TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  const existingTaskCount = database
    .prepare("SELECT COUNT(*) AS count FROM tasks")
    .get() as { count: number };

  if (existingTaskCount.count === 0) {
    const insert = database.prepare(`
      INSERT INTO tasks (
        id, name, chain_id, contract_address, expected_event, event_signature,
        check_window_blocks, status, health, last_checked_at, last_checked_block,
        last_event_block, notes, created_at, updated_at
      ) VALUES (
        @id, @name, @chain_id, @contract_address, @expected_event, @event_signature,
        @check_window_blocks, @status, @health, @last_checked_at, @last_checked_block,
        @last_event_block, @notes, @created_at, @updated_at
      )
    `);

    const seedMany = database.transaction((tasks: MonitoringTask[]) => {
      for (const task of tasks) {
        insert.run({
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
      }
    });

    seedMany(seedTasks);
  }

  return {
    database,
    mapRowToTask
  };
};
