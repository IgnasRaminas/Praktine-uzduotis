import mysql from 'mysql2/promise';
import { getDatabaseConfig } from './config.js';

let pool;

export function getDatabasePool() {
  pool ??= mysql.createPool(getDatabaseConfig());
  return pool;
}

export async function closeDatabasePool() {
  const activePool = pool;
  pool = undefined;
  await activePool?.end();
}

export async function withTransaction(operation) {
  const connection = await getDatabasePool().getConnection();

  try {
    await connection.beginTransaction();
    const result = await operation(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
