import sql from 'mssql';
import { getPool } from '../../config/db';

export async function listCategories() {
  const pool = await getPool();
  const result = await pool
    .request()
    .query('SELECT CategoryId, Name FROM dbo.Categories WHERE IsActive = 1 ORDER BY Name');
  return result.recordset;
}

export async function createCategory(name: string) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('name', sql.NVarChar(50), name)
    .query('INSERT INTO dbo.Categories (Name) OUTPUT INSERTED.CategoryId, INSERTED.Name VALUES (@name)');
  return result.recordset[0];
}
