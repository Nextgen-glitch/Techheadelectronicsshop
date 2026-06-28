import React, { useState, ReactNode } from 'react';
import { Search, ChevronLeft, ChevronRight, Filter } from 'lucide-react';

export interface Column<T> {
  header: string;
  accessor: (item: T) => ReactNode;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  title: string;
}

export function DataTable<T>({ data, columns, title }: DataTableProps<T>) {
  const [query, setQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredData = data.filter(item => 
    JSON.stringify(item).toLowerCase().includes(query.toLowerCase())
  );

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="bg-admin-card border border-admin-border rounded-xl space-y-4 py-4">
      <div className="flex justify-between items-center px-6">
        <h2 className="font-medium text-admin-text text-lg">{title}</h2>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-admin-muted" />
            <input 
              type="text" 
              placeholder="Search..." 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="bg-admin-bg border border-admin-border py-2 pl-9 pr-4 rounded-lg text-sm focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary text-admin-text"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-admin-border text-admin-text rounded-lg text-sm font-medium hover:bg-admin-bg transition-colors cursor-pointer">
            <Filter className="w-4 h-4" /> Filter
          </button>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-admin-text">
          <thead className="text-admin-muted bg-admin-bg border-y border-admin-border font-medium">
            <tr>
              {columns.map((col, i) => <th key={i} className="px-6 py-4 font-medium">{col.header}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-border">
            {paginatedData.map((item, i) => (
              <tr key={i} className="hover:bg-admin-bg transition-colors">
                {columns.map((col, j) => <td key={j} className="px-6 py-4">{col.accessor(item)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between items-center px-6 pt-2">
        <span className="text-admin-muted text-sm">Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredData.length)} of {filteredData.length} entries</span>
        <div className="flex gap-2">
          <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="p-2 border border-admin-border bg-white rounded-lg disabled:opacity-50 text-admin-text hover:bg-admin-bg cursor-pointer transition-colors"><ChevronLeft className="w-4 h-4"/></button>
          <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="p-2 border border-admin-border bg-white rounded-lg disabled:opacity-50 text-admin-text hover:bg-admin-bg cursor-pointer transition-colors"><ChevronRight className="w-4 h-4"/></button>
        </div>
      </div>
    </div>
  );
}
