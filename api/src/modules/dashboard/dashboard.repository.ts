import { getPool } from '../../config/db';

export async function getDashboard() {
  const pool = await getPool();
  const result = await pool.request().execute('dbo.GetDashboard');
  const [byStatus, [summary], workload] = result.recordsets as unknown as [
    { Status: string; Total: number }[],
    { Overdue: number; AvgResolutionHours: number | null }[],
    { Name: string; Total: number }[],
  ];
  return {
    byStatus,
    overdue: summary.Overdue,
    avgResolutionHours: summary.AvgResolutionHours,
    workload,
  };
}
