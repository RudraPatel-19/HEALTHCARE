import { useState, useEffect, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Plus, X, Search, Loader2, Sparkles, RefreshCcw } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "./ux/empty-state";
import { TableSkeleton } from "./ux/skeletons";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "datetime-local" | "textarea" | "select";
  options?:
    { value: string; label: string }[] | (() => Promise<{ value: string; label: string }[]>);
  required?: boolean;
  placeholder?: string;
  defaultValue?: string;
};

export type Column = {
  key: string;
  label: string;
  render?: (row: any) => ReactNode;
  className?: string;
};

export function ModulePage({
  title,
  subtitle,
  icon,
  table,
  select = "*",
  orderBy = "created_at",
  orderAsc = false,
  columns,
  fields,
  searchColumn,
  createLabel = "Add",
  transformInsert,
  beforeInsert,
  extraHeader,
}: {
  title: string;
  subtitle: string;
  icon?: ReactNode;
  table: string;
  select?: string;
  orderBy?: string;
  orderAsc?: boolean;
  columns: Column[];
  fields: Field[];
  searchColumn?: string;
  createLabel?: string;
  transformInsert?: (values: Record<string, any>) => Record<string, any>;
  beforeInsert?: (values: Record<string, any>) => Promise<void> | void;
  extraHeader?: ReactNode;
}) {
  const qc = useQueryClient();
  const [searchVal, setSearchVal] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [open, setOpen] = useState(false);

  // Search Debouncing (300ms)
  useEffect(() => {
    const handler = setTimeout(() => {
      setQ(searchVal);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchVal]);

  // Reset page to 1 when search query changes
  useEffect(() => {
    setPage(1);
  }, [q]);

  const list = useQuery({
    queryKey: [table, q, page, pageSize],
    queryFn: async () => {
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      let query = (supabase as any)
        .from(table)
        .select(select, { count: "exact" })
        .order(orderBy, { ascending: orderAsc });

      if (q && searchColumn) {
        query = query.ilike(searchColumn, `%${q}%`);
      }

      const { data, error, count } = await query.range(from, to);
      if (error) throw error;
      return {
        data: (data ?? []) as any[],
        count: count ?? 0,
      };
    },
  });

  const create = useMutation({
    mutationFn: async (values: Record<string, any>) => {
      if (beforeInsert) {
        await beforeInsert(values);
      }
      const payload = transformInsert ? transformInsert(values) : values;
      const { error } = await (supabase as any).from(table).insert(payload);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(`${createLabel} saved`);
      qc.invalidateQueries({ queryKey: [table] });
      setOpen(false);
    },
    onError: (e: any) => toast.error(e.message ?? "Failed to save"),
  });

  const totalRecords = list.data?.count ?? 0;
  const totalPages = Math.ceil(totalRecords / pageSize) || 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          {icon && (
            <div className="grid h-12 w-12 place-items-center rounded-2xl gradient-brand text-white shadow-elevated">
              {icon}
            </div>
          )}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              SmartHealth Module
            </div>
            <h1 className="mt-1 text-2xl font-bold">{title}</h1>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => list.refetch()}
            className="rounded-xl border px-3 py-2 text-sm font-medium hover:bg-secondary inline-flex items-center gap-1"
          >
            <RefreshCcw className="h-4 w-4" /> Refresh
          </button>
          <button
            onClick={() => setOpen(true)}
            className="rounded-xl gradient-brand px-4 py-2 text-sm font-semibold text-white shadow-elevated inline-flex items-center gap-1"
          >
            <Plus className="h-4 w-4" /> {createLabel}
          </button>
        </div>
      </div>

      {extraHeader}

      <div className="rounded-2xl border bg-panel shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="Search…"
              className="input pl-9"
            />
          </div>
          <div className="text-xs text-muted-foreground inline-flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-success" />
            {totalRecords} records · live from database
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase text-muted-foreground border-b">
                {columns.map((c) => (
                  <th key={c.key} className={`px-4 py-3 ${c.className ?? ""}`}>
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {list.isLoading && (
                <tr>
                  <td colSpan={columns.length} className="p-0">
                    <TableSkeleton rows={3} />
                  </td>
                </tr>
              )}
              {list.data?.data?.length === 0 && !list.isLoading && (
                <tr>
                  <td colSpan={columns.length} className="p-4">
                    <EmptyState
                      title={`No ${title} found`}
                      description={`There are currently no records for ${title.toLowerCase()}.`}
                      action={
                        <button
                          onClick={() => setOpen(true)}
                          className="rounded-xl gradient-brand px-4 py-2 text-sm font-semibold text-white shadow-elevated inline-flex items-center gap-1 mt-2"
                        >
                          <Plus className="h-4 w-4" /> {createLabel}
                        </button>
                      }
                    />
                  </td>
                </tr>
              )}
              {list.data?.data?.map((row) => (
                <tr key={row.id} className="hover:bg-secondary/50">
                  {columns.map((c) => (
                    <td key={c.key} className={`px-4 py-3 ${c.className ?? ""}`}>
                      {c.render ? c.render(row) : String((row as any)[c.key] ?? "—")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Show</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="rounded-lg border bg-secondary/50 px-2 py-1 focus:outline-none"
            >
              {[5, 10, 20, 50, 100].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
            <span>entries</span>
            <span className="mx-2">•</span>
            <span>
              Showing {totalRecords === 0 ? 0 : (page - 1) * pageSize + 1} to{" "}
              {Math.min(totalRecords, page * pageSize)} of {totalRecords} entries
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="rounded-xl border px-3 py-1.5 text-xs font-semibold hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              Previous
            </button>

            {(() => {
              const pages = [];
              const startPage = Math.max(1, page - 2);
              const endPage = Math.min(totalPages, page + 2);
              for (let p = startPage; p <= endPage; p++) {
                pages.push(p);
              }
              return pages.map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`h-8 w-8 rounded-xl text-xs font-bold transition ${
                    page === p
                      ? "gradient-brand text-white shadow-elevated"
                      : "border hover:bg-secondary"
                  }`}
                >
                  {p}
                </button>
              ));
            })()}

            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="rounded-xl border px-3 py-1.5 text-xs font-semibold hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {open && (
        <CreateDialog
          title={`${createLabel}`}
          fields={fields}
          submitting={create.isPending}
          onClose={() => setOpen(false)}
          onSubmit={(values) => create.mutate(values)}
        />
      )}
    </div>
  );
}

function CreateDialog({
  title,
  fields,
  onClose,
  onSubmit,
  submitting,
}: {
  title: string;
  fields: Field[];
  onClose: () => void;
  onSubmit: (values: Record<string, any>) => void;
  submitting: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl rounded-3xl bg-panel p-6 shadow-elevated max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border hover:bg-secondary"
        >
          <X className="h-4 w-4" />
        </button>
        <h3 className="text-xl font-bold">{title}</h3>
        <form
          className="mt-4 grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget as HTMLFormElement;
            const values: Record<string, any> = {};
            fields.forEach((f) => {
              const el = form.elements.namedItem(f.name) as HTMLInputElement | null;
              if (!el) return;
              let v: any = el.value;
              if (v === "") v = null;
              if (f.type === "number" && v !== null) v = Number(v);
              values[f.name] = v;
            });
            onSubmit(values);
          }}
        >
          {fields.map((f) => (
            <label key={f.name} className={`block ${f.type === "textarea" ? "sm:col-span-2" : ""}`}>
              <div className="mb-1.5 text-xs font-medium">
                {f.label}
                {f.required && <span className="text-destructive"> *</span>}
              </div>
              {f.type === "textarea" ? (
                <div>
                  <textarea
                    name={f.name}
                    required={f.required}
                    placeholder={f.placeholder}
                    defaultValue={f.defaultValue}
                    maxLength={1000}
                    onChange={(e) => {
                      const counter = document.getElementById(`counter-${f.name}`);
                      if (counter) counter.innerText = `${e.target.value.length}/1000`;
                    }}
                    className="input min-h-[80px]"
                  />
                  <div
                    className="mt-1 text-right text-[10px] text-muted-foreground"
                    id={`counter-${f.name}`}
                  >
                    0/1000
                  </div>
                </div>
              ) : f.type === "select" ? (
                <AsyncSelect field={f} />
              ) : (
                <input
                  name={f.name}
                  type={f.type ?? "text"}
                  required={f.required}
                  placeholder={f.placeholder}
                  defaultValue={f.defaultValue}
                  className="input"
                />
              )}
            </label>
          ))}
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-xl border px-4 py-2 text-sm">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl gradient-brand px-4 py-2 text-sm font-semibold text-white inline-flex items-center gap-2"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />} Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AsyncSelect({ field }: { field: Field }) {
  const isFn = typeof field.options === "function";
  const q = useQuery({
    queryKey: ["opts", field.name],
    enabled: isFn,
    queryFn: () => (field.options as any)(),
  });
  const options = isFn ? (q.data ?? []) : ((field.options as any[]) ?? []);
  return (
    <select
      name={field.name}
      required={field.required}
      defaultValue={field.defaultValue ?? ""}
      className="input"
    >
      <option value="">— Select —</option>
      {options.map((o: any) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
