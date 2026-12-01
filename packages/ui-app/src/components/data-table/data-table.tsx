import * as React from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type Row,
  type SortingState,
  type RowSelectionState,
  type VisibilityState,
} from '@tanstack/react-table';
import { cn } from '@/lib/cn';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/table';
import { Checkbox } from '@/components/checkbox';
import { SortIcon } from './data-table-column-header';
import { DataTablePagination } from './data-table-pagination';
import { DataTableToolbar } from './data-table-toolbar';
import { DataTableCardView } from './data-table-card-view';
import { DataTablePopInRow } from './data-table-pop-in-row';
import { useResponsiveColumns } from './use-responsive-columns';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import type { DataTableMobileDisplay } from './data-table.types';

export type DataTableVariant = 'rows' | 'grid';

export interface DataTableProps<TData> {
  columns: ColumnDef<TData, unknown>[];
  data: TData[];
  variant?: DataTableVariant;
  enableSorting?: boolean;
  enableRowSelection?: boolean;
  enableColumnVisibility?: boolean;
  enablePagination?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];
  stickyColumns?: number;
  onRowSelectionChange?: (selectedRows: TData[]) => void;
  emptyState?: React.ReactNode;
  className?: string;
  'aria-label'?: string;
  /**
   * Mobile display mode.
   * - 'table': standard table with responsive column hiding + pop-in (default)
   * - 'cards': rows render as vertical cards with label-value pairs
   *
   * Consumer controls when to switch:
   *   const { isMobile } = useBreakpoint();
   *   <DataTable mobileDisplay={isMobile ? 'cards' : 'table'} ... />
   */
  mobileDisplay?: DataTableMobileDisplay;
  /**
   * Custom render function for card view.
   * If not provided, a default card layout is generated from columns.
   */
  renderCard?: (row: TData, index: number) => React.ReactNode;
}

// 並べ替えの既定の比べ方。数は大きさで、文字は利用者の言語の辞書の順で比べる（中の数字は数の大きさ・
// 日本語の環境ではひらがなとカタカナは同じ扱い）。TanStack の既定（'auto'）は 11 行目以降の値で比べ方を
// 決めるため、行が 10 行以下だと '10' が '9' より前に来るなど、行数で並び方が変わる。
let collator: Intl.Collator | undefined;
function compareCells<TData>(a: Row<TData>, b: Row<TData>, columnId: string): number {
  const x = a.getValue(columnId);
  const y = b.getValue(columnId);
  if (typeof x === 'number' && typeof y === 'number') return x - y;
  collator ??= new Intl.Collator(undefined, { numeric: true });
  return collator.compare(String(x ?? ''), String(y ?? ''));
}

const ariaSortOf = (sorted: false | 'asc' | 'desc') =>
  sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined;

export function DataTable<TData>({
  columns,
  data,
  variant = 'rows',
  enableSorting = false,
  enableRowSelection = false,
  enableColumnVisibility = false,
  enablePagination = false,
  pageSize = 10,
  pageSizeOptions,
  stickyColumns = 0,
  onRowSelectionChange,
  emptyState,
  className,
  'aria-label': ariaLabel,
  mobileDisplay,
  renderCard,
}: DataTableProps<TData>) {
  const isGrid = variant === 'grid';
  const gridCellClass = isGrid
    ? 'border-r border-[var(--color-border)] last:border-r-0'
    : '';
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const headerRowRef = React.useRef<HTMLTableRowElement>(null);
  const [stickyOffsets, setStickyOffsets] = React.useState<number[]>([]);
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});

  // Responsive column hiding + pop-in
  const { breakpoint } = useBreakpoint();
  const { responsiveVisibility, poppedInColumnIds } = useResponsiveColumns(
    columns,
    breakpoint,
  );

  // Merge responsive visibility with user-controlled visibility
  const mergedVisibility = React.useMemo(
    () => ({ ...responsiveVisibility, ...columnVisibility }),
    [responsiveVisibility, columnVisibility],
  );

  const allColumns = React.useMemo(() => {
    if (!enableRowSelection) return columns;

    const selectColumn: ColumnDef<TData, unknown> = {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
                ? 'indeterminate'
                : false
          }
          onCheckedChange={(value) =>
            table.toggleAllPageRowsSelected(!!value)
          }
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    };

    return [selectColumn, ...columns];
  }, [columns, enableRowSelection]);

  const table = useReactTable({
    data,
    columns: allColumns,
    state: { sorting, rowSelection, columnVisibility: mergedVisibility },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    ...(enableSorting && { getSortedRowModel: getSortedRowModel() }),
    ...(enablePagination && {
      getPaginationRowModel: getPaginationRowModel(),
    }),
    enableRowSelection,
    // 並べ替えを有効にしていない表は、見出しを押せない（渡さないと押せるのに並ばない）
    enableSorting,
    // 見出しは、どの列も 1 回目で昇順・2 回目で降順・3 回目で元の順（TanStack の既定では数の列だけ降順から）。
    // 列で比べ方・向きを決めてあれば、そちらを使う
    sortDescFirst: false,
    defaultColumn: { sortingFn: compareCells },
    initialState: { pagination: { pageSize } },
  });

  React.useEffect(() => {
    if (onRowSelectionChange) {
      const selectedRows = table
        .getFilteredSelectedRowModel()
        .rows.map((row) => row.original);
      onRowSelectionChange(selectedRows);
    }
  }, [rowSelection, table, onRowSelectionChange]);

  React.useEffect(() => {
    if (stickyColumns > 0 && headerRowRef.current) {
      const ths = headerRowRef.current.querySelectorAll('th');
      const offsets: number[] = [];
      let left = 0;
      for (let i = 0; i < stickyColumns && i < ths.length; i++) {
        offsets.push(left);
        left += ths[i].offsetWidth;
      }
      setStickyOffsets(offsets);
    }
  }, [stickyColumns, mergedVisibility]);

  const getCellStyle = (cell: { column: { getSize: () => number } }, colIndex: number): React.CSSProperties | undefined => {
    if (stickyColumns <= 0) return undefined;
    const size = cell.column.getSize();
    const base: React.CSSProperties = { minWidth: size, width: size };
    if (colIndex >= stickyColumns || stickyOffsets.length === 0) return base;
    return {
      ...base,
      position: 'sticky',
      left: stickyOffsets[colIndex] ?? 0,
      zIndex: 1,
    };
  };

  const stickyCellClass = (colIndex: number) =>
    colIndex < stickyColumns
      ? 'bg-[var(--color-surface)] [tr:hover>&]:bg-[var(--color-surface-muted)] [tr[data-state=selected]>&]:bg-[var(--color-surface-accent)]'
      : '';

  const stickyHeadClass = (colIndex: number) =>
    colIndex < stickyColumns
      ? 'bg-[var(--color-surface-muted)]'
      : '';

  const showToolbar = enableRowSelection || enableColumnVisibility;
  const isCardView = mobileDisplay === 'cards';

  return (
    <div className={cn('rounded-md border border-[var(--color-border)]', className)}>
      {showToolbar && (
        <DataTableToolbar
          table={table}
          enableColumnVisibility={enableColumnVisibility}
        />
      )}

      {isCardView ? (
        <DataTableCardView
          table={table}
          columns={columns}
          enableRowSelection={enableRowSelection}
          renderCard={renderCard}
          ariaLabel={ariaLabel}
        />
      ) : (
        <Table aria-label={ariaLabel} className={stickyColumns > 0 ? 'min-w-max' : undefined}>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} ref={headerRowRef}>
                {headerGroup.headers.map((header, colIndex) => (
                  <TableHead key={header.id} className={cn(gridCellClass, stickyHeadClass(colIndex))} style={getCellStyle(header, colIndex)} aria-sort={ariaSortOf(header.column.getIsSorted())}>
                    {header.isPlaceholder ? null : header.column.getCanSort() ? (
                      <button
                        className="flex items-center gap-1 -ml-2 px-2 py-1 rounded-md hover:bg-[var(--color-surface-muted)] transition-colors duration-fast touch:min-h-[--touch-target-min]"
                        onClick={header.column.getToggleSortingHandler()}
                        aria-label={`Sort by ${typeof header.column.columnDef.header === 'string' ? header.column.columnDef.header : header.column.id}`}
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                        <SortIcon sorted={header.column.getIsSorted()} />
                      </button>
                    ) : (
                      flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <React.Fragment key={row.id}>
                  <TableRow
                    data-state={row.getIsSelected() ? 'selected' : undefined}
                    {...(enableRowSelection && {
                      onClick: () => row.toggleSelected(),
                      className: 'cursor-pointer',
                    })}
                  >
                    {row.getVisibleCells().map((cell, colIndex) => (
                      <TableCell key={cell.id} className={cn(gridCellClass, stickyCellClass(colIndex))} style={getCellStyle(cell, colIndex)}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                  {poppedInColumnIds.length > 0 && (
                    <DataTablePopInRow
                      row={row}
                      columns={columns}
                      poppedInColumnIds={poppedInColumnIds}
                      visibleColumnCount={row.getVisibleCells().length}
                    />
                  )}
                </React.Fragment>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={allColumns.length}
                  className="h-24 text-center"
                >
                  {emptyState ?? 'No results.'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}

      {enablePagination && (
        <DataTablePagination
          table={table}
          pageSizeOptions={pageSizeOptions}
        />
      )}
    </div>
  );
}
DataTable.displayName = 'DataTable';
