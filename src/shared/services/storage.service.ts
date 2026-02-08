import fs from 'fs';
import path from 'path';
import { config } from '../../config/config.js';

export class StorageService {
  static ensureDir() {
    if (!fs.existsSync(config.storageDir)) {
      fs.mkdirSync(config.storageDir, { recursive: true });
    }
  }

  static getFilePath(storedName: string) {
    return path.join(config.storageDir, storedName);
  }

  static deleteFile(storedName: string) {
    const fullPath = this.getFilePath(storedName);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  }

  static fileExists(storedName: string) {
    return fs.existsSync(this.getFilePath(storedName));
  }
}
