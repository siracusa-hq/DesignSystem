import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { axe } from 'vitest-axe';
import type { ColumnDef } from '@tanstack/react-table';
import { DataTable } from './data-table';

interface TestData {
  id: number;
  name: string;
  status: string;
}

const testData: TestData[] = Array.from({ length: 25 }, (_, i) => ({
  id: i + 1,
  name: `Item ${i + 1}`,
  status: i % 2 === 0 ? 'Active' : 'Inactive',
}));

const columns: ColumnDef<TestData, unknown>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'status', header: 'Status' },
];

const sortableColumns: ColumnDef<TestData, unknown>[] = [
  { accessorKey: 'name', header: 'Name', enableSorting: true },
  { accessorKey: 'status', header: 'Status', enableSorting: true },
];

/** 本体の行の 1 列目の文字（見出しの行を除く） */
const firstCells = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell')[0]?.textContent);

describe('DataTable', () => {
  it('renders data rows', () => {
    render(
      <DataTable columns={columns} data={testData.slice(0, 3)} aria-label="Test table" />,
    );
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
    expect(screen.getByText('Item 3')).toBeInTheDocument();
  });

  it('renders column headers', () => {
    render(
      <DataTable columns={columns} data={testData.slice(0, 1)} aria-label="Test table" />,
    );
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
  });

  it('shows empty state when no data', () => {
    render(
      <DataTable columns={columns} data={[]} aria-label="Test table" />,
    );
    expect(screen.getByText('No results.')).toBeInTheDocument();
  });

  it('shows custom empty state', () => {
    render(
      <DataTable
        columns={columns}
        data={[]}
        emptyState={<div>Nothing here</div>}
        aria-label="Test table"
      />,
    );
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
  });

  it('enables pagination', async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={columns}
        data={testData}
        enablePagination
        pageSize={10}
        aria-label="Test table"
      />,
    );

    expect(screen.getByText('1-10 of 25')).toBeInTheDocument();
    expect(screen.getByText('Item 1')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByText('11-20 of 25')).toBeInTheDocument();
  });

  it('disables previous button on first page', () => {
    render(
      <DataTable
        columns={columns}
        data={testData}
        enablePagination
        pageSize={10}
        aria-label="Test table"
      />,
    );
    expect(
      screen.getByRole('button', { name: 'Previous page' }),
    ).toBeDisabled();
  });

  it('enables row selection with checkboxes', async () => {
    const onSelectionChange = vi.fn();
    const user = userEvent.setup();
    render(
      <DataTable
        columns={columns}
        data={testData.slice(0, 3)}
        enableRowSelection
        onRowSelectionChange={onSelectionChange}
        aria-label="Test table"
      />,
    );

    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes.length).toBe(4); // 1 header + 3 rows

    await user.click(checkboxes[1]); // select first row
    expect(onSelectionChange).toHaveBeenCalled();
  });

  it('select all checkbox works', async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={columns}
        data={testData.slice(0, 3)}
        enableRowSelection
        aria-label="Test table"
      />,
    );

    const selectAll = screen.getByRole('checkbox', { name: 'Select all' });
    await user.click(selectAll);

    const rowCheckboxes = screen.getAllByRole('checkbox', { name: 'Select row' });
    rowCheckboxes.forEach((cb) => {
      expect(cb).toHaveAttribute('data-state', 'checked');
    });
  });

  it('shows selected count in toolbar', async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={columns}
        data={testData.slice(0, 3)}
        enableRowSelection
        aria-label="Test table"
      />,
    );

    const checkboxes = screen.getAllByRole('checkbox', { name: 'Select row' });
    await user.click(checkboxes[0]);
    expect(screen.getByText('1 selected')).toBeInTheDocument();
  });

  it('enables column visibility toggle', async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={columns}
        data={testData.slice(0, 3)}
        enableColumnVisibility
        aria-label="Test table"
      />,
    );

    const toggleBtn = screen.getByRole('button', { name: 'Toggle columns' });
    await user.click(toggleBtn);
    expect(screen.getByText('name')).toBeInTheDocument();
    expect(screen.getByText('status')).toBeInTheDocument();
  });

  it('enables sorting', async () => {
    const user = userEvent.setup();
    const data = [
      { id: 1, name: 'Charlie', status: 'Active' },
      { id: 2, name: 'Alice', status: 'Inactive' },
      { id: 3, name: 'Bob', status: 'Active' },
    ];
    render(
      <DataTable
        columns={sortableColumns}
        data={data}
        enableSorting
        aria-label="Test table"
      />,
    );

    // Click sort button for Name column
    await user.click(screen.getByRole('button', { name: 'Sort by Name' }));
    const cells = screen.getAllByRole('cell');
    const names = cells
      .filter((_, i) => i % 2 === 0)
      .map((c) => c.textContent);
    expect(names).toEqual(['Alice', 'Bob', 'Charlie']);
  });

  it('does not render sort buttons when sorting is disabled', () => {
    render(<DataTable columns={columns} data={testData.slice(0, 3)} aria-label="Test table" />);
    expect(screen.queryByRole('button', { name: /Sort by/ })).not.toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Name' })).not.toHaveAttribute('aria-sort');
  });

  it('sorts ascending, then descending, then back to the original order', async () => {
    const user = userEvent.setup();
    const data = [
      { id: 1, name: 'Charlie', status: 'Active' },
      { id: 2, name: 'Alice', status: 'Inactive' },
      { id: 3, name: 'Bob', status: 'Active' },
    ];
    const { container } = render(
      <DataTable columns={columns} data={data} enableSorting aria-label="Test table" />,
    );
    const header = screen.getByRole('columnheader', { name: /Name/ });
    const sortByName = () => user.click(screen.getByRole('button', { name: 'Sort by Name' }));

    await sortByName();
    expect(firstCells()).toEqual(['Alice', 'Bob', 'Charlie']);
    expect(header).toHaveAttribute('aria-sort', 'ascending');
    expect(await axe(container)).toHaveNoViolations();
    await sortByName();
    expect(firstCells()).toEqual(['Charlie', 'Bob', 'Alice']);
    expect(header).toHaveAttribute('aria-sort', 'descending');
    await sortByName();
    expect(firstCells()).toEqual(['Charlie', 'Alice', 'Bob']);
    expect(header).not.toHaveAttribute('aria-sort');
  });

  it('compares numbers inside text by value and ignores case, even with few rows', async () => {
    const user = userEvent.setup();
    const data = ['item 10', 'Item 9', 'item 1'].map((name, i) => ({ id: i, name, status: '' }));
    render(<DataTable columns={columns} data={data} enableSorting aria-label="Test table" />);
    await user.click(screen.getByRole('button', { name: 'Sort by Name' }));
    expect(firstCells()).toEqual(['item 1', 'Item 9', 'item 10']);
  });

  it('sorts number columns ascending first', async () => {
    const user = userEvent.setup();
    const amountColumns: ColumnDef<{ amount: number }, unknown>[] = [
      { accessorKey: 'amount', header: 'Amount' },
    ];
    const data = [{ amount: 10 }, { amount: 9 }, { amount: 100 }];
    render(<DataTable columns={amountColumns} data={data} enableSorting aria-label="Test table" />);
    await user.click(screen.getByRole('button', { name: 'Sort by Amount' }));
    expect(firstCells()).toEqual(['9', '10', '100']);
  });

  it('changes page size', async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={columns}
        data={testData}
        enablePagination
        pageSize={10}
        pageSizeOptions={[5, 10, 20]}
        aria-label="Test table"
      />,
    );

    const trigger = screen.getByRole('combobox', { name: 'Rows per page' });
    await user.click(trigger);
    const option = await screen.findByRole('option', { name: '5' });
    await user.click(option);
    expect(screen.getByText('1-5 of 25')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(
      <DataTable
        columns={columns}
        data={testData.slice(0, 1)}
        className="custom-dt"
        aria-label="Test table"
      />,
    );
    expect(container.firstChild).toHaveClass('custom-dt');
  });

  it('renders grid variant with column borders', () => {
    const { container } = render(
      <DataTable
        columns={columns}
        data={testData.slice(0, 2)}
        variant="grid"
        aria-label="Test table"
      />,
    );
    const cells = container.querySelectorAll('td');
    expect(cells[0].className).toContain('border-r');
  });

  it('rows variant has no column borders by default', () => {
    const { container } = render(
      <DataTable
        columns={columns}
        data={testData.slice(0, 2)}
        aria-label="Test table"
      />,
    );
    const cells = container.querySelectorAll('td');
    expect(cells[0].className).not.toContain('border-r');
  });

  it('passes axe accessibility check', async () => {
    const { container } = render(
      <DataTable columns={columns} data={testData.slice(0, 3)} aria-label="Test table" />,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe with pagination', async () => {
    const { container } = render(
      <DataTable
        columns={columns}
        data={testData}
        enablePagination
        pageSize={10}
        aria-label="Test table"
      />,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  /* ---------------------------------------------------------------
     Card View (mobileDisplay)
     --------------------------------------------------------------- */

  it('renders cards when mobileDisplay is "cards"', () => {
    render(
      <DataTable
        columns={columns}
        data={testData.slice(0, 2)}
        mobileDisplay="cards"
        aria-label="Card table"
      />,
    );
    const list = screen.getByRole('list', { name: 'Card table' });
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  it('renders label-value pairs in card view', () => {
    render(
      <DataTable
        columns={columns}
        data={testData.slice(0, 1)}
        mobileDisplay="cards"
        aria-label="Card table"
      />,
    );
    // Columns become labels in the card
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('hides columns marked with hideInCardView', () => {
    const columnsWithHide: ColumnDef<TestData, unknown>[] = [
      { accessorKey: 'name', header: 'Name' },
      { accessorKey: 'status', header: 'Status', meta: { hideInCardView: true } },
    ];
    render(
      <DataTable
        columns={columnsWithHide}
        data={testData.slice(0, 1)}
        mobileDisplay="cards"
        aria-label="Card table"
      />,
    );
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.queryByText('Status')).not.toBeInTheDocument();
  });

  it('supports renderCard custom render', () => {
    render(
      <DataTable
        columns={columns}
        data={testData.slice(0, 1)}
        mobileDisplay="cards"
        renderCard={(row) => <div data-testid="custom">{row.name}</div>}
        aria-label="Card table"
      />,
    );
    expect(screen.getByTestId('custom')).toHaveTextContent('Item 1');
  });

  it('shows checkboxes in card view with enableRowSelection', () => {
    render(
      <DataTable
        columns={columns}
        data={testData.slice(0, 1)}
        mobileDisplay="cards"
        enableRowSelection
        aria-label="Card table"
      />,
    );
    expect(screen.getByRole('checkbox', { name: 'Select row' })).toBeInTheDocument();
  });

  it('shows empty state in card view', () => {
    render(
      <DataTable
        columns={columns}
        data={[]}
        mobileDisplay="cards"
        aria-label="Card table"
      />,
    );
    expect(screen.getByText('No results.')).toBeInTheDocument();
  });

  it('card view passes axe accessibility check', async () => {
    const { container } = render(
      <DataTable
        columns={columns}
        data={testData.slice(0, 3)}
        mobileDisplay="cards"
        aria-label="Card table"
      />,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('shows pagination in card view', () => {
    render(
      <DataTable
        columns={columns}
        data={testData}
        mobileDisplay="cards"
        enablePagination
        pageSize={5}
        aria-label="Card table"
      />,
    );
    // Pagination should be present
    expect(screen.getByLabelText('Next page')).toBeInTheDocument();
    // Only first 5 items should show
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(5);
  });
});
