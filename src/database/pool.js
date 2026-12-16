import mysql from 'mysql2/promise';
import { getDatabaseConfig } from './config.js';

let pool;

export function getDatabasePool() {
  pool ??= mysql.createPool(getDatabaseConfig());
  return pool;
}
