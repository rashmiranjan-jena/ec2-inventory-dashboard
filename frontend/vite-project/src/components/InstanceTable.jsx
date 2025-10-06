import React from "react";
import { useReactTable, getCoreRowModel } from "@tanstack/react-table";

function InstanceTable({ data, total, page, setPage, limit }) {
  const columns = React.useMemo(
    () => [
      { header: "ID", accessorKey: "instance_id" },
      { header: "Type", accessorKey: "instance_type" },
      { header: "State", accessorKey: "state" },
      { header: "Region", accessorKey: "region" },
      {
        header: "Launch Time",
        accessorKey: "launch_time",
        cell: ({ row }) => new Date(row.original.launch_time).toLocaleString(),
      },
      { header: "Public IP", accessorKey: "public_ip" },
      { header: "Private IP", accessorKey: "private_ip" },
    ],
    []
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: Math.ceil(total / limit),
    state: {
      pagination: {
        pageIndex: page - 1,
        pageSize: limit,
      },
    },
    onPaginationChange: (updater) => {
      const newState =
        typeof updater === "function"
          ? updater({ pageIndex: page - 1, pageSize: limit })
          : updater;
      setPage(newState.pageIndex + 1);
    },
  });

  return (
    <div>
      <table>
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th key={header.id}>{header.column.columnDef.header}</th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id}>{cell.getValue() ?? "-"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div
        className="pagination"
        style={{
          marginTop: "20px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <button
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Previous
        </button>
        <span>
          Page {page} of {table.getPageCount() || 1}
        </span>
        <button
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default InstanceTable;
