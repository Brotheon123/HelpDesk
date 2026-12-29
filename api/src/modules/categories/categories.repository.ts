import { getPool } from '../../config/db';

export async function listCategories() {
  const pool = await getPool();
  const result = await pool
    .request()
    .query('SELECT CategoryId, Name FROM dbo.Categories WHERE IsActive = 1 ORDER BY Name');
  return result.recordset;
}
