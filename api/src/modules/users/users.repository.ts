import sql from 'mssql';
import { getPool } from '../../config/db';
import type { Role } from '../../middleware/auth';

export interface UserRow {
  UserId: number;
  Email: string;
  DisplayName: string;
  PasswordHash: string;
  Role: Role;
  IsActive: boolean;
}

export async function findByEmail(email: string): Promise<UserRow | undefined> {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('email', sql.NVarChar(254), email)
    .query<UserRow>('SELECT * FROM dbo.Users WHERE Email = @email');
  return result.recordset[0];
}

export async function findById(userId: number): Promise<UserRow | undefined> {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('userId', sql.Int, userId)
    .query<UserRow>('SELECT * FROM dbo.Users WHERE UserId = @userId');
  return result.recordset[0];
}

export async function createUser(email: string, displayName: string, passwordHash: string): Promise<UserRow> {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('email', sql.NVarChar(254), email)
    .input('displayName', sql.NVarChar(100), displayName)
    .input('passwordHash', sql.NVarChar(255), passwordHash)
    .query<UserRow>(`
      INSERT INTO dbo.Users (Email, DisplayName, PasswordHash)
      OUTPUT INSERTED.*
      VALUES (@email, @displayName, @passwordHash)`);
  return result.recordset[0];
}

export async function listByRole(role: Role) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('role', sql.VarChar(20), role)
    .query(`
      SELECT UserId, DisplayName, Email, Role FROM dbo.Users
      WHERE Role = @role AND IsActive = 1 ORDER BY DisplayName`);
  return result.recordset;
}

export async function setRole(userId: number, role: Role) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('userId', sql.Int, userId)
    .input('role', sql.VarChar(20), role)
    .query(`
      UPDATE dbo.Users SET Role = @role
      OUTPUT INSERTED.UserId, INSERTED.DisplayName, INSERTED.Email, INSERTED.Role
      WHERE UserId = @userId`);
  return result.recordset[0];
}
