import { NextRequest, NextResponse } from 'next/server';
import { executeQuery, validateSQL } from '@/lib/db';
import type { SQLExecuteRequest, SQLExecuteResponse } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body: SQLExecuteRequest = await request.json();
    const { query, params } = body;

    if (!query || typeof query !== 'string') {
      return NextResponse.json<SQLExecuteResponse>(
        {
          success: false,
          error: 'Invalid query',
        },
        { status: 400 }
      );
    }

    const validation = validateSQL(query);
    if (!validation.isValid) {
      return NextResponse.json<SQLExecuteResponse>(
        {
          success: false,
          error: validation.error,
        },
        { status: 403 }
      );
    }

    const result = await executeQuery(query, params);

    return NextResponse.json<SQLExecuteResponse>({
      success: true,
      data: result.rows,
      rowCount: result.rowCount,
      fields: result.fields,
      executionTime: result.executionTime,
    });
  } catch (error: any) {
    console.error('Query execution error:', error);

    return NextResponse.json<SQLExecuteResponse>(
      {
        success: false,
        error: 'Query execution failed',
        details: error.message,
      },
      { status: 500 }
    );
  }
}
