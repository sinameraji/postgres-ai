'use client';

import { useState, useRef, useEffect } from 'react';
import { SQLEditor } from '@/components/SQLEditor';
import { ResultsPanel } from '@/components/ResultsPanel';
import { AIAssistant } from '@/components/AIAssistant';
import { SchemaExplorer } from '@/components/SchemaExplorer';
import type { SQLExecuteResponse } from '@/types';

export default function Home() {
  const [sqlQuery, setSqlQuery] = useState('SELECT * FROM users LIMIT 10;');
  const [queryResult, setQueryResult] = useState<SQLExecuteResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [schemaContext, setSchemaContext] = useState<string>('');
  const [rightPanelWidth, setRightPanelWidth] = useState(360);
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const executeQuery = async (query: string) => {
    setIsLoading(true);
    setQueryResult(null);

    try {
      const response = await fetch('/api/sql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });

      const data: SQLExecuteResponse = await response.json();
      setQueryResult(data);
    } catch (error: any) {
      setQueryResult({
        success: false,
        error: 'Network error',
        details: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSQLGenerated = (sql: string) => {
    setSqlQuery(sql);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const newWidth = containerRect.right - e.clientX;

      // Set min and max width constraints
      const minWidth = 300;
      const maxWidth = 800;
      const constrainedWidth = Math.min(Math.max(newWidth, minWidth), maxWidth);

      requestAnimationFrame(() => {
        setRightPanelWidth(constrainedWidth);
      });
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing]);

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-950">
      <header className="h-14 border-b border-gray-800 flex items-center px-6 bg-gray-900">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-brand-green rounded flex items-center justify-center">
            <svg
              className="w-5 h-5 text-black"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"
              />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-100">Postgres Visualizer</h1>
        </div>
      </header>

      <div ref={containerRef} className="flex-1 flex overflow-hidden">
        <div className="flex-1 grid grid-rows-[1fr_320px] border-r border-gray-800">
          <div className="border-b border-gray-800">
            <SQLEditor value={sqlQuery} onChange={setSqlQuery} onExecute={executeQuery} />
          </div>

          <div className="overflow-hidden">
            <ResultsPanel
              data={queryResult?.data}
              fields={queryResult?.fields}
              isLoading={isLoading}
              error={queryResult?.error || queryResult?.details}
              executionTime={queryResult?.executionTime}
            />
          </div>
        </div>

        {/* Resize Handle */}
        <div
          onMouseDown={handleMouseDown}
          className="w-1.5 bg-gray-800 hover:bg-brand-green cursor-col-resize transition-colors flex items-center justify-center relative group"
          style={{ minWidth: '6px' }}
        >
          <div className="absolute inset-y-0 -left-2 -right-2 cursor-col-resize z-10" />
          {/* Visual indicator dots */}
          <div className="flex flex-col gap-1.5 pointer-events-none z-0">
            <div className="w-1 h-1 bg-gray-600 rounded-full group-hover:bg-white transition-colors"></div>
            <div className="w-1 h-1 bg-gray-600 rounded-full group-hover:bg-white transition-colors"></div>
            <div className="w-1 h-1 bg-gray-600 rounded-full group-hover:bg-white transition-colors"></div>
          </div>
        </div>

        <div
          style={{ width: `${rightPanelWidth}px` }}
          className="grid grid-rows-[1fr_auto] overflow-hidden"
        >
          <div className="overflow-hidden">
            <AIAssistant onSQLGenerated={handleSQLGenerated} schemaContext={schemaContext} />
          </div>

          <div className="h-64 overflow-hidden">
            <SchemaExplorer onSchemaLoad={setSchemaContext} />
          </div>
        </div>
      </div>
    </div>
  );
}
