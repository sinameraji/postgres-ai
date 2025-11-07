import { GoogleGenerativeAI } from '@google/generative-ai';
import type { TableSchema } from '@/types';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export function buildSchemaContext(tables: TableSchema[]): string {
  if (!tables || tables.length === 0) {
    return 'No schema information available.';
  }

  let schemaText = 'DATABASE SCHEMA:\n\n';

  for (const table of tables) {
    schemaText += `Table: ${table.table_name}\n`;
    schemaText += 'Columns:\n';

    for (const col of table.columns) {
      schemaText += `  - ${col.column_name} (${col.data_type})${col.is_nullable === 'YES' ? ' NULL' : ' NOT NULL'}\n`;
    }

    schemaText += '\n';
  }

  return schemaText;
}

export function buildSQLPrompt(query: string, schemaContext: string): string {
  return `You are a PostgreSQL expert. Generate a valid PostgreSQL query based on the following request.

${schemaContext}

USER REQUEST:
${query}

CONSTRAINTS:
- Return ONLY the SQL query, no explanations or markdown code blocks
- Use standard PostgreSQL syntax
- Include appropriate WHERE clauses for filtering
- Limit results to 100 rows by default unless user specifies otherwise
- Use proper JOIN syntax when multiple tables are involved
- For aggregations, include appropriate GROUP BY clauses
- Always qualify column names with table names if multiple tables are involved
- Use single quotes for string literals

If the request is unclear or you need more information, respond with:
-- Please clarify: [your question here]

SQL QUERY:`;
}

export async function generateSQL(
  naturalLanguageQuery: string,
  schemaContext: string
): Promise<string> {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const prompt = buildSQLPrompt(naturalLanguageQuery, schemaContext);

  const result = await model.generateContent(prompt);
  const response = await result.response;
  let text = response.text();

  // Clean up the response - remove markdown code blocks if present
  text = text.replace(/```sql\n?/g, '').replace(/```\n?/g, '').trim();

  return text;
}
