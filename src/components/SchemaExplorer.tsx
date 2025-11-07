'use client';

import { useState, useEffect } from 'react';
import type { TableSchema } from '@/types';

interface SchemaExplorerProps {
  onSchemaLoad?: (schema: string) => void;
}

export function SchemaExplorer({ onSchemaLoad }: SchemaExplorerProps) {
  const [tables, setTables] = useState<TableSchema[]>([]);
  const [expandedTables, setExpandedTables] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSchema();
  }, []);

  const fetchSchema = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/schema');
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch schema');
      }

      setTables(data.tables || []);

      if (onSchemaLoad && data.tables) {
        const schemaText = data.tables
          .map((table: TableSchema) => {
            const columns = table.columns
              .map((col) => `  - ${col.column_name} (${col.data_type})`)
              .join('\n');
            return `Table: ${table.table_name}\n${columns}`;
          })
          .join('\n\n');
        onSchemaLoad(schemaText);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTable = (tableName: string) => {
    setExpandedTables((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(tableName)) {
        newSet.delete(tableName);
      } else {
        newSet.add(tableName);
      }
      return newSet;
    });
  };

  return (
    <div className="h-full flex flex-col bg-gray-900 border-t border-gray-800">
      <div className="px-4 py-3 border-b border-gray-800 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-100">Schema Explorer</h3>
        <button
          onClick={fetchSchema}
          disabled={isLoading}
          className="text-xs text-brand-green hover:text-green-400 disabled:opacity-50"
        >
          Refresh
        </button>
      </div>

      <div className="flex-1 overflow-auto p-2">
        {isLoading && (
          <div className="text-center text-gray-500 text-sm py-8">Loading schema...</div>
        )}

        {error && (
          <div className="p-3 bg-red-900/20 border border-red-500 rounded mx-2 mt-2">
            <p className="text-red-400 text-xs">{error}</p>
          </div>
        )}

        {!isLoading && !error && tables.length === 0 && (
          <div className="text-center text-gray-500 text-sm py-8">
            No tables found in the database.
          </div>
        )}

        {!isLoading && tables.length > 0 && (
          <div className="space-y-1">
            {tables.map((table) => (
              <div key={table.table_name} className="rounded">
                <button
                  onClick={() => toggleTable(table.table_name)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-gray-800 rounded transition-colors"
                >
                  <svg
                    className={`w-3 h-3 text-gray-400 transition-transform ${
                      expandedTables.has(table.table_name) ? 'rotate-90' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                  <span className="text-sm text-gray-200 font-medium">
                    {table.table_name}
                  </span>
                  <span className="text-xs text-gray-500 ml-auto">
                    {table.columns.length} columns
                  </span>
                </button>

                {expandedTables.has(table.table_name) && (
                  <div className="ml-8 mr-2 mt-1 mb-2 space-y-1">
                    {table.columns.map((column) => (
                      <div
                        key={column.column_name}
                        className="flex items-center justify-between px-3 py-1.5 text-xs bg-gray-800/50 rounded"
                      >
                        <span className="text-gray-300 font-mono">
                          {column.column_name}
                        </span>
                        <span className="text-gray-500">
                          {column.data_type}
                          {column.is_nullable === 'NO' && (
                            <span className="ml-1 text-yellow-500">*</span>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
