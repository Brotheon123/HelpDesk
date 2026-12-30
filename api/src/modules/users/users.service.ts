import type { Role } from '../../middleware/auth';
import { HttpError } from '../../middleware/errorHandler';
import * as users from './users.repository';

export const list = (role: Role) => users.listByRole(role);

export async function changeRole(userId: number, role: Role, adminId: number) {
  // Stops an admin from removing their own access by mistake.
  if (userId === adminId) throw new HttpError(400, 'You cannot change your own role');
  const user = await users.setRole(userId, role);
  if (!user) throw new HttpError(404, 'User not found');
  return user;
}
