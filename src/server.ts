import { createApp } from "./app";
import { config } from "./config";
import { createDatabase } from "./db/database";
import { TaskRepository } from "./repositories/taskRepository";
import { AuthService } from "./services/authService";
import { createBlockchainClient } from "./services/blockchainClient";
import { MonitorService } from "./services/monitorService";

const { database, mapRowToTask } = createDatabase(config.databasePath);
const repository = new TaskRepository(database, mapRowToTask);
const blockchainClient = createBlockchainClient(config.rpcUrl);
const authService = new AuthService(
  config.adminUsername,
  config.adminPassword,
  config.authTokenSecret
);
const monitorService = new MonitorService(
  repository,
  blockchainClient,
  config.monitorIntervalMs
);

const app = createApp(repository, authService);

app.listen(config.port, () => {
  monitorService.start();
  console.log(`Monitoring API running on port ${config.port}`);
});
