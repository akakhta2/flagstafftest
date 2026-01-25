import * as React from 'react';

import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    useReactTable,
    SortingState,
} from '@tanstack/react-table';

import ChevronLeft from '../../assets/images/svgs/chevron-left.svg';
import ChevronRight from '../../assets/images/svgs/chevron-right.svg';

const variantClasses = {
    default: 'border-collapse w-full',
    compact: 'border-collapse w-full text-sm',
    striped:
        'border-collapse w-full [&>tbody>tr:nth-child(even)]:bg-[#00000005] [&>tbody>tr:nth-child(even)]:border-y [&>tbody>tr:nth-child(even)]:border-[#0000001F]',
};

interface TableProps<TData> {
    data: TData[];
    columns: ColumnDef<TData, any>[];
    pageCount: number;
    message?: string;
    onPaginationChange?: (pageIndex: number, pageSize: number) => void;
    onSortingChange?: (sorting: SortingState) => void;
    enableSorting?: boolean;
    initialPageSize?: number;

    /** Values passed from parent */
    currentPageIndex?: number; // 1-based
    currentPageSize?: number;

    showPagination?: boolean;
    variant?: 'default' | 'compact' | 'striped';
    minWidth?: string;
}

export function Table<TData>({
    data,
    columns,
    pageCount,
    message,
    onPaginationChange,
    onSortingChange,
    currentPageIndex,
    currentPageSize,
    enableSorting = false,
    initialPageSize = 10,
    showPagination = true,
    variant = 'default',
    minWidth = '1100px',
}: Readonly<TableProps<TData>>) {
    const [sorting, setSorting] = React.useState<SortingState>([]);

    const [pagination, setPagination] = React.useState({
        pageIndex: (currentPageIndex ?? 1) - 1,
        pageSize: currentPageSize ?? initialPageSize,
    });

    const table = useReactTable({
        data,
        columns,
        pageCount,
        state: {
            sorting,
            pagination,
        },

        onSortingChange: (updater) => {
            const next =
                typeof updater === 'function' ? updater(sorting) : updater;
            setSorting(next);
            onSortingChange?.(next);
        },

        onPaginationChange: (updater) => {
            const next =
                typeof updater === 'function' ? updater(pagination) : updater;

            setPagination(next);

            onPaginationChange?.(next.pageIndex + 1, next.pageSize);
        },

        manualPagination: true,
        manualSorting: enableSorting,
        getCoreRowModel: getCoreRowModel(),
    });

    React.useEffect(() => {
        setPagination((prev) => ({
            pageIndex: (currentPageIndex ?? 1) - 1,
            pageSize: currentPageSize ?? prev.pageSize,
        }));
    }, [currentPageIndex, currentPageSize]);

    return (
        <div className="w-full">
            <table className={variantClasses[variant]} style={{ minWidth }}>
                <thead className="text-left text-[13px] text-[#000000DE] font-medium">
                    {table.getHeaderGroups().map((headerGroup) => (
                        <tr key={headerGroup.id} className="border-b">
                            {headerGroup.headers.map((header) => {
                                const canSort =
                                    enableSorting &&
                                    header.column.getCanSort?.();
                                return (
                                    <th
                                        key={header.id}
                                        className={`p-4 ${
                                            canSort
                                                ? 'cursor-pointer select-none'
                                                : ''
                                        }`}
                                        onClick={
                                            canSort
                                                ? header.column.getToggleSortingHandler()
                                                : undefined
                                        }
                                    >
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                  header.column.columnDef
                                                      .header,
                                                  header.getContext()
                                              )}
                                        {canSort &&
                                            (header.column.getIsSorted() ===
                                            'asc'
                                                ? ' 🔼'
                                                : header.column.getIsSorted() ===
                                                    'desc'
                                                  ? ' 🔽'
                                                  : '')}
                                    </th>
                                );
                            })}
                        </tr>
                    ))}
                </thead>

                {data.length === 0 ? (
                    <tbody>
                        <tr>
                            <td
                                colSpan={columns.length}
                                className="text-center py-10 text-sm text-gray-500"
                            >
                                {message ?? 'No data available'}
                            </td>
                        </tr>
                    </tbody>
                ) : (
                    <tbody className="text-sm text-gray-700">
                        {table.getRowModel().rows.map((row) => (
                            <tr key={row.id}>
                                {row.getVisibleCells().map((cell) => (
                                    <td key={cell.id} className="px-4 py-3">
                                        {flexRender(
                                            cell.column.columnDef.cell,
                                            cell.getContext()
                                        )}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                )}
            </table>

            {showPagination && (
                <div className="flex items-center justify-between py-3 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                        <span>Rows per page:</span>
                        <select
                            value={pagination.pageSize}
                            onChange={(e) => {
                                const newSize = Number(e.target.value);

                                setPagination({
                                    pageIndex: 0,
                                    pageSize: newSize,
                                });

                                onPaginationChange?.(1, newSize);
                            }}
                            className="border rounded px-2 py-1"
                        >
                            {[5, 10, 20].map((size) => (
                                <option key={size} value={size}>
                                    {size}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-center gap-4">
                        <span>
                            Page {pagination.pageIndex + 1} of {pageCount}
                        </span>

                        <div className="flex gap-6">
                            <button
                                onClick={() =>
                                    table.setPageIndex(pagination.pageIndex - 1)
                                }
                                disabled={pagination.pageIndex <= 0}
                                className="disabled:opacity-50"
                            >
                                <img src={ChevronLeft} alt="chevron-left" />
                            </button>

                            <button
                                onClick={() =>
                                    table.setPageIndex(pagination.pageIndex + 1)
                                }
                                disabled={pagination.pageIndex + 1 >= pageCount}
                                className="disabled:opacity-50"
                            >
                                <img src={ChevronRight} alt="chevron-right" />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
