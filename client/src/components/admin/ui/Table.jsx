import React from "react";

const Table = ({ columns, children, emptyMessage = "No data available", isEmpty }) => {
  return (
    <div className="w-full overflow-x-auto rounded-md bg-white border border-gray-200">
      <table className="w-full text-left text-sm text-gray-500">
        <thead className="bg-[#e9eff2] text-xs uppercase text-gray-700">
          <tr>
            {columns.map((col, index) => (
              <th key={index} scope="col" className="px-6 py-4 font-semibold">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {isEmpty ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-6 py-8 text-center text-gray-500"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            children
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
