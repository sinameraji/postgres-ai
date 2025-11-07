export interface QueryResult {
  rows: any[];
  rowCount: number;
  fields: Array<{
    name: string;
    dataTypeID: number;
  }>;
  executionTime?: number;
}

export interface SQLExecuteRequest {
  query: string;
  params?: any[];
}

export interface SQLExecuteResponse {
  success: boolean;
  data?: any[];
  rowCount?: number;
  fields?: Array<{ name: string; dataTypeID: number }>;
  executionTime?: number;
  error?: string;
  details?: string;
}

export interface AIGenerateRequest {
  query: string;
  schema?: string;
}

export interface AIGenerateResponse {
  sql: string;
  generated: boolean;
  error?: string;
}

export interface TableSchema {
  table_name: string;
  columns: ColumnSchema[];
}

export interface ColumnSchema {
  column_name: string;
  data_type: string;
  is_nullable: string;
}

export interface SchemaResponse {
  success: boolean;
  tables?: TableSchema[];
  error?: string;
}
