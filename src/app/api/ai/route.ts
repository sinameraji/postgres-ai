import { NextRequest, NextResponse } from 'next/server';
import { generateSQL } from '@/lib/gemini';
import type { AIGenerateRequest, AIGenerateResponse } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body: AIGenerateRequest = await request.json();
    const { query, schema } = body;

    if (!query) {
      return NextResponse.json<AIGenerateResponse>(
        { sql: '', generated: false, error: 'Query is required' },
        { status: 400 }
      );
    }

    const sqlQuery = await generateSQL(query, schema || 'No schema provided');

    return NextResponse.json<AIGenerateResponse>({
      sql: sqlQuery,
      generated: true,
    });
  } catch (error: any) {
    console.error('Gemini API error:', error);
    return NextResponse.json<AIGenerateResponse>(
      { sql: '', generated: false, error: 'Failed to generate SQL' },
      { status: 500 }
    );
  }
}
