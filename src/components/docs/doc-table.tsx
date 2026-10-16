import type { ReactNode } from "react";

/** Tableau de doc (règles, accessibilité, propriétés) : en-tête gris, première colonne de 256 px. */
export function DocTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full text-left text-body-sm">
        <thead className="bg-surface-subtle text-muted-foreground">
          <tr>
            {head.map((cell, i) => (
              <th key={i} className={i === 0 ? "w-64 px-5 py-3 text-label-sm" : "px-5 py-3 text-label-sm"}>
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, i) => (
                <td key={i} className="px-5 py-3 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
