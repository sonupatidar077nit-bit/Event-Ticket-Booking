import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { ConflictError, UnauthorizedError, ValidationError } from '../errors/AppError';
import { IUserRepository } from '../repositories/interfaces';
import { JwtUserPayload, PublicUser, User, UserRole } from '../types/models';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface AuthResponse {
  token: string;
  user: PublicUser;
}

function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt
  };
}

/**
 * Handles user registration, credential verification, and JWT issuance.
 */
export class AuthService {
  constructor(private readonly userRepo: IUserRepository) {}

  public async register(input: {
    name?: string;
    email?: string;
    password?: string;
    adminCode?: string;
  }): Promise<AuthResponse> {
    const name = typeof input.name === 'string' ? input.name.trim() : '';
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input.password === 'string' ? input.password : '';

    if (!name || name.length < 2) {
      throw new ValidationError('Name must be at least 2 characters long');
    }
    if (!EMAIL_REGEX.test(email)) {
      throw new ValidationError('A valid email address is required');
    }
    if (password.length < 6) {
      throw new ValidationError('Password must be at least 6 characters long');
    }

    const existing = this.userRepo.findByEmail(email);
    if (existing) {
      throw new ConflictError('An account with this email already exists');
    }

    const role: UserRole =
      input.adminCode && input.adminCode === env.adminSecret ? 'admin' : 'user';

    const passwordHash = await bcrypt.hash(password, 10);
    const user = this.userRepo.create({ name, email, passwordHash, role });

    return {
      token: this.signToken(user),
      user: toPublicUser(user)
    };
  }

  public async login(input: { email?: string; password?: string }): Promise<AuthResponse> {
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input.password === 'string' ? input.password : '';

    if (!email || !password) {
      throw new ValidationError('Email and password are required');
    }

    const user = this.userRepo.findByEmail(email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    return {
      token: this.signToken(user),
      user: toPublicUser(user)
    };
  }

  private signToken(user: User): string {
    const payload: JwtUserPayload = {
      userId: user.id,
      email: user.email,
      role: user.role
    };

    return jwt.sign(payload, env.jwtSecret, {
      expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn']
    });
  }
}
