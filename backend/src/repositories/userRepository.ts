import { AppDatabase } from '../db/database';
import { User, UserRole } from '../types/models';
import { IUserRepository } from './interfaces';

interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  created_at: string;
}

function mapUserRow(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
    createdAt: row.created_at
  };
}

/**
 * SQLite-backed repository for user persistence.
 */
export class UserRepository implements IUserRepository {
  constructor(private readonly db: AppDatabase) {}

  public findByEmail(email: string): User | undefined {
    const stmt = this.db.raw.prepare(
      'SELECT id, name, email, password_hash, role, created_at FROM users WHERE lower(email) = lower(?)'
    );
    const row = stmt.get(email.trim()) as UserRow | undefined;
    return row ? mapUserRow(row) : undefined;
  }

  public findById(id: number): User | undefined {
    const stmt = this.db.raw.prepare(
      'SELECT id, name, email, password_hash, role, created_at FROM users WHERE id = ?'
    );
    const row = stmt.get(id) as UserRow | undefined;
    return row ? mapUserRow(row) : undefined;
  }

  public create(input: {
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
  }): User {
    const createdAt = new Date().toISOString();
    const normalizedEmail = input.email.trim().toLowerCase();
    const stmt = this.db.raw.prepare(
      'INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)'
    );
    const result = stmt.run(input.name.trim(), normalizedEmail, input.passwordHash, input.role, createdAt);
    const id = Number(result.lastInsertRowid);

    return {
      id,
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash: input.passwordHash,
      role: input.role,
      createdAt
    };
  }
}
