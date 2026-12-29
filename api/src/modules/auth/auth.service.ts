import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { HttpError } from '../../middleware/errorHandler';
import * as users from '../users/users.repository';
import type { LoginInput, RegisterInput } from './auth.schema';

const ROUNDS = 12;
// Compared against when the email is unknown, so both failures take similar time.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', ROUNDS);

// Never send the password hash to the client.
const toPublic = (u: users.UserRow) => ({
  userId: u.UserId,
  email: u.Email,
  displayName: u.DisplayName,
  role: u.Role,
});

export async function register({ email, displayName, password }: RegisterInput) {
  const hash = await bcrypt.hash(password, ROUNDS);
  try {
    return toPublic(await users.createUser(email, displayName, hash));
  } catch (err) {
    const code = (err as { number?: number }).number;
    if (code === 2627 || code === 2601) throw new HttpError(409, 'Email is already registered');
    throw err;
  }
}

export async function login({ email, password }: LoginInput) {
  const user = await users.findByEmail(email);
  const matches = await bcrypt.compare(password, user?.PasswordHash ?? DUMMY_HASH);
  if (!user || !matches || !user.IsActive) throw new HttpError(401, 'Invalid email or password');

  const token = jwt.sign({ userId: user.UserId, role: user.Role }, env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: '1h',
  });
  return { token, user: toPublic(user) };
}

export async function getCurrentUser(userId: number) {
  const user = await users.findById(userId);
  if (!user || !user.IsActive) throw new HttpError(401, 'Account not available');
  return toPublic(user);
}
