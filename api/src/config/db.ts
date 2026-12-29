import sql from 'mssql';
import { env } from './env';

let pool: Promise<sql.ConnectionPool> | undefined;

export function getPool() {
  pool ??= new sql.ConnectionPool({
    server: env.DB_SERVER,
    port: env.DB_PORT,
    database: env.DB_NAME,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    options: { trustServerCertificate: env.DB_TRUST_CERT === 'true' },
  })
    .connect()
    .catch((err) => {
      pool = undefined; // allow a retry on the next request
      throw err;
    });
  return pool;
}
