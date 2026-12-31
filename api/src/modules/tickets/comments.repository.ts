import sql from 'mssql';
import { getPool } from '../../config/db';
import type { CommentInput } from './comments.schema';

export async function listComments(ticketId: number, includeInternal: boolean) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('ticketId', sql.Int, ticketId)
    .input('includeInternal', sql.Bit, includeInternal)
    .query(`
      SELECT c.CommentId, c.Body, c.IsInternal, c.CreatedAt, u.DisplayName AS AuthorName
      FROM dbo.TicketComments c
      JOIN dbo.Users u ON u.UserId = c.AuthorId
      WHERE c.TicketId = @ticketId AND (c.IsInternal = 0 OR @includeInternal = 1)
      ORDER BY c.CreatedAt, c.CommentId`);
  return result.recordset;
}

export async function addComment(ticketId: number, authorId: number, input: CommentInput) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('ticketId', sql.Int, ticketId)
    .input('authorId', sql.Int, authorId)
    .input('body', sql.NVarChar(2000), input.body)
    .input('isInternal', sql.Bit, input.isInternal)
    .query(`
      INSERT INTO dbo.TicketComments (TicketId, AuthorId, Body, IsInternal)
      OUTPUT INSERTED.CommentId
      VALUES (@ticketId, @authorId, @body, @isInternal)`);
  return result.recordset[0];
}
