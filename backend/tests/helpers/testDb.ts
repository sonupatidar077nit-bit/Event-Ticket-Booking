import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createDatabase, AppDatabase } from '../../src/db/database';

export interface TestDbContext {
  db: AppDatabase;
  dbPath: string;
  cleanup: () => void;
}

/**
 * Creates a real file-backed SQLite database in a temporary directory for isolated integration tests.
 */
export function createTestDb(): TestDbContext {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'etbs-test-'));
  const dbPath = path.join(tempDir, 'test.sqlite');
  const db = createDatabase(dbPath);

  return {
    db,
    dbPath,
    cleanup: () => {
      db.close();
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  };
}
