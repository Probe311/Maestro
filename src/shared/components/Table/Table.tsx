import { ReactNode } from 'react';
import { Scrollbar } from '../Scrollbar';

export interface Column<T> {
  key: string;
  label: string;
  render?: (item: T) => ReactNode;
  sortable?: boolean;
  className?: string;
}

export interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  onRowClick?: (item: T) => void;
  searchable?: boolean;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
  emptyMessage?: string;
  className?: string;
}

export default function Table<T extends Record<string, any>>({
  columns,
  data,
  onRowClick,
  searchable = false,
  searchPlaceholder = 'Recherche...',
  onSearch,
  emptyMessage = 'Aucune donnée disponible',
  className = '',
}: TableProps<T>) {
  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
      {searchable && (
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">Recherche</label>
            <input
              type="text"
              placeholder={searchPlaceholder}
              onChange={(e) => onSearch?.(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
        </div>
      )}
      
      <Scrollbar direction="horizontal">
        <table className="w-full">
          <thead className="bg-info-600 text-white">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`
                    px-4 py-3 text-left text-sm font-semibold
                    ${column.sortable ? 'cursor-pointer hover:bg-info-700' : ''}
                    ${column.className || ''}
                  `}
                >
                  <div className="flex items-center gap-2">
                    {column.label}
                    {column.sortable && (
                      <span className="text-xs opacity-75">
                        <i className="fas fa-sort" />
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-gray-500">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((item, index) => (
                <tr
                  key={(item as any).id || index}
                  onClick={() => onRowClick?.(item)}
                  className={`
                    hover:bg-gray-50 transition-colors
                    ${onRowClick ? 'cursor-pointer' : ''}
                  `}
                >
                  {columns.map((column) => (
                    <td key={column.key} className={`px-4 py-3 text-sm text-gray-700 ${column.className || ''}`}>
                      {column.render ? column.render(item) : item[column.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Scrollbar>
    </div>
  );
}

