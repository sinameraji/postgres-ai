'use client';

import { useState } from 'react';

interface ResultsPanelProps {
  data?: any[];
  fields?: { name: string; dataTypeID: number }[];
  isLoading?: boolean;
  error?: string;
  executionTime?: number;
}

export function ResultsPanel({ data, fields, isLoading, error, executionTime }: ResultsPanelProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<'table' | 'json'>('table');
  const rowsPerPage = 50;

  const totalPages = Math.ceil((data?.length || 0) / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = data?.slice(startIndex, startIndex + rowsPerPage);

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-gray-400">Executing query...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <div className="p-4 bg-red-900/20 border border-red-500 rounded">
          <p className="text-red-400 font-semibold mb-1">Error</p>
          <p className="text-red-300 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-gray-400">No results. Run a query to see data.</div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-900">
      <div className="flex justify-between items-center px-4 py-2 border-b border-gray-800">
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-400">{data.length} rows</span>
          {executionTime !== undefined && (
            <span className="text-xs text-gray-500">
              Executed in {executionTime}ms
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('table')}
            className={`px-3 py-1 rounded text-sm ${
              viewMode === 'table'
                ? 'bg-brand-green text-black font-medium'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            Table
          </button>
          <button
            onClick={() => setViewMode('json')}
            className={`px-3 py-1 rounded text-sm ${
              viewMode === 'json'
                ? 'bg-brand-green text-black font-medium'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            JSON
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {viewMode === 'table' ? (
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-gray-800 z-10">
              <tr>
                {fields?.map((field) => (
                  <th
                    key={field.name}
                    className="px-4 py-3 text-left font-medium text-gray-300 border-b border-gray-700"
                  >
                    {field.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedData?.map((row, i) => (
                <tr
                  key={i}
                  className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors"
                >
                  {fields?.map((field) => (
                    <td key={field.name} className="px-4 py-2 text-gray-300">
                      {row[field.name] === null
                        ? <span className="text-gray-500 italic">NULL</span>
                        : typeof row[field.name] === 'object'
                        ? JSON.stringify(row[field.name])
                        : String(row[field.name])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <pre className="p-4 text-xs text-gray-300 font-mono">
            {JSON.stringify(data, null, 2)}
          </pre>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-3 px-4 py-3 border-t border-gray-800 bg-gray-900">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1.5 rounded bg-gray-800 text-sm text-gray-300 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>
          <span className="text-sm text-gray-400">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-1.5 rounded bg-gray-800 text-sm text-gray-300 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
