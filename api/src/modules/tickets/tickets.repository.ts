import sql from 'mssql';
import { getPool } from '../../config/db';
import type { CreateTicketInput } from './tickets.schema';

export interface TicketRow {
  TicketId: number;
  Title: string;
  Description: string;
  CategoryId: number;
  Priority: string;
  Status: string;
  RequesterId: number;
  AssigneeId: number | null;
  CreatedAt: Date;
  UpdatedAt: Date;
}

// Returns undefined when the category does not exist or is inactive.
export async function createTicket(input: CreateTicketInput, requesterId: number): Promise<TicketRow | undefined> {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('title', sql.NVarChar(150), input.title)
    .input('description', sql.NVarChar(sql.MAX), input.description)
    .input('categoryId', sql.Int, input.categoryId)
    .input('priority', sql.VarChar(10), input.priority)
    .input('requesterId', sql.Int, requesterId)
    .query<TicketRow>(`
      INSERT INTO dbo.Tickets (Title, Description, CategoryId, Priority, RequesterId)
      OUTPUT INSERTED.*
      SELECT @title, @description, CategoryId, @priority, @requesterId
      FROM dbo.Categories
      WHERE CategoryId = @categoryId AND IsActive = 1`);
  return result.recordset[0];
}

// Pass a requesterId to limit the list to that person's tickets.
export async function listTickets(requesterId?: number): Promise<TicketRow[]> {
  const pool = await getPool();
  const request = pool.request();
  let where = '';
  if (requesterId !== undefined) {
    request.input('requesterId', sql.Int, requesterId);
    where = 'WHERE RequesterId = @requesterId';
  }
  const result = await request.query<TicketRow>(
    `SELECT * FROM dbo.Tickets ${where} ORDER BY CreatedAt DESC, TicketId DESC`,
  );
  return result.recordset;
}

export async function findTicket(ticketId: number): Promise<TicketRow | undefined> {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('ticketId', sql.Int, ticketId)
    .query<TicketRow>('SELECT * FROM dbo.Tickets WHERE TicketId = @ticketId');
  return result.recordset[0];
}

// Each change and its history row are saved in one transaction.
export async function setAssignee(ticketId: number, assigneeId: number, changedById: number): Promise<TicketRow | undefined> {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('ticketId', sql.Int, ticketId)
    .input('assigneeId', sql.Int, assigneeId)
    .input('changedById', sql.Int, changedById)
    .query<TicketRow>(`
      SET XACT_ABORT ON;
      BEGIN TRANSACTION;
      DECLARE @oldId INT =
        (SELECT AssigneeId FROM dbo.Tickets WITH (UPDLOCK) WHERE TicketId = @ticketId);

      UPDATE dbo.Tickets SET AssigneeId = @assigneeId, UpdatedAt = SYSUTCDATETIME()
      WHERE TicketId = @ticketId AND (AssigneeId IS NULL OR AssigneeId <> @assigneeId);

      IF @@ROWCOUNT = 1
        INSERT INTO dbo.TicketHistory (TicketId, ChangedById, Field, OldValue, NewValue)
        SELECT @ticketId, @changedById, 'Assignee',
          (SELECT DisplayName FROM dbo.Users WHERE UserId = @oldId), DisplayName
        FROM dbo.Users WHERE UserId = @assigneeId;
      COMMIT;

      SELECT * FROM dbo.Tickets WHERE TicketId = @ticketId;`);
  return result.recordset[0];
}

// Only updates if the status is still "from", so two agents cannot overwrite each other.
export async function setStatus(ticketId: number, from: string, to: string, changedById: number): Promise<TicketRow | undefined> {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('ticketId', sql.Int, ticketId)
    .input('from', sql.VarChar(20), from)
    .input('to', sql.VarChar(20), to)
    .input('changedById', sql.Int, changedById)
    .query<TicketRow>(`
      SET XACT_ABORT ON;
      BEGIN TRANSACTION;
      UPDATE dbo.Tickets SET Status = @to, UpdatedAt = SYSUTCDATETIME()
      WHERE TicketId = @ticketId AND Status = @from;
      DECLARE @changed INT = @@ROWCOUNT;

      IF @changed = 1
        INSERT INTO dbo.TicketHistory (TicketId, ChangedById, Field, OldValue, NewValue)
        VALUES (@ticketId, @changedById, 'Status', @from, @to);
      COMMIT;

      SELECT * FROM dbo.Tickets WHERE TicketId = @ticketId AND @changed = 1;`);
  return result.recordset[0];
}

export async function listHistory(ticketId: number, includeAssignee: boolean) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('ticketId', sql.Int, ticketId)
    .input('includeAssignee', sql.Bit, includeAssignee)
    .query(`
      SELECT h.HistoryId, h.Field, h.OldValue, h.NewValue, h.ChangedAt, u.DisplayName AS ChangedBy
      FROM dbo.TicketHistory h
      JOIN dbo.Users u ON u.UserId = h.ChangedById
      WHERE h.TicketId = @ticketId AND (h.Field = 'Status' OR @includeAssignee = 1)
      ORDER BY h.ChangedAt, h.HistoryId`);
  return result.recordset;
}
