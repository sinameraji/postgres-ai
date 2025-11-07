import { NextResponse } from 'next/server';
import { getSchema } from '@/lib/db';
import type { SchemaResponse } from '@/types';

export async function GET() {
  try {
    const tables = await getSchema();

    return NextResponse.json<SchemaResponse>({
      success: true,
      tables,
    });
  } catch (error: any) {
    console.error('Schema fetch error:', error);
    return NextResponse.json<SchemaResponse>(
      {
        success: false,
        error: 'Failed to fetch schema',
      },
      { status: 500 }
    );
  }
}
