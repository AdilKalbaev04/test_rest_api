import 'reflect-metadata';
import { app } from './app.js';
import { config } from './config/config.js';
import { AppDataSource } from './data-source.js';
import fs from 'fs';

const start = async () => {
  try {
    if (!fs.existsSync(config.storageDir)) {
      fs.mkdirSync(config.storageDir, { recursive: true });
    }

    let lastError: unknown = null;
    for (let attempt = 1; attempt <= config.db.connectRetries; attempt += 1) {
      try {
        await AppDataSource.initialize();
        console.log('Database connected');
        lastError = null;
        break;
      } catch (err) {
        lastError = err;
        console.error(`DB Connection attempt ${attempt} failed`);
        await new Promise((resolve) => setTimeout(resolve, config.db.connectDelayMs));
      }
    }
    if (lastError) throw lastError;

    app.listen(config.port, () => {
      console.log(`Server running on port ${config.port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

void start();
