import { Pool } from 'pg';
import type { QueryResult, TableSchema } from '@/types';

const globalForDb = global as unknown as {
  pool: Pool | undefined;
};

export function getPool() {
  if (!globalForDb.pool) {
    globalForDb.pool = new Pool({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });

    globalForDb.pool.on('error', (err) => {
      console.error('Unexpected pool error:', err);
    });
  }

  return globalForDb.pool;
}

export async function closePool() {
  if (globalForDb.pool) {
    await globalForDb.pool.end();
    globalForDb.pool = undefined;
  }
}

const FORBIDDEN_KEYWORDS = [
  /\bDROP\s+TABLE\b/i,
  /\bDROP\s+DATABASE\b/i,
  /\bTRUNCATE\b/i,
  /\bDELETE\s+FROM\b/i,
  /\bUPDATE\b/i,
  /\bINSERT\s+INTO\b/i,
  /\bALTER\b/i,
  /\bCREATE\b/i,
];

export function validateSQL(query: string) {
  for (const pattern of FORBIDDEN_KEYWORDS) {
    if (pattern.test(query)) {
      return {
        isValid: false,
        error: 'This operation is not allowed (read-only mode)',
      };
    }
  }

  if (query.length > 10000) {
    return {
      isValid: false,
      error: 'Query exceeds maximum length',
    };
  }

  return { isValid: true };
}

export async function executeQuery(queryText: string, params?: any[]): Promise<QueryResult> {
  const pool = getPool();
  const client = await pool.connect();

  const startTime = Date.now();

  try {
    const result = params
      ? await client.query(queryText, params)
      : await client.query(queryText);

    const executionTime = Date.now() - startTime;

    return {
      rows: result.rows,
      rowCount: result.rowCount || 0,
      fields: result.fields.map(f => ({
        name: f.name,
        dataTypeID: f.dataTypeID,
      })),
      executionTime,
    };
  } finally {
    client.release();
  }
}

export async function getSchema(): Promise<TableSchema[]> {
  const pool = getPool();
  const client = await pool.connect();

  try {
    const tablesResult = await client.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);

    const tables: TableSchema[] = [];

    for (const row of tablesResult.rows) {
      const tableName = row.table_name;

      const columnsResult = await client.query(`
        SELECT
          column_name,
          data_type,
          is_nullable
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = $1
        ORDER BY ordinal_position
      `, [tableName]);

      tables.push({
        table_name: tableName,
        columns: columnsResult.rows,
      });
    }

    return tables;
  } finally {
    client.release();
  }
}
