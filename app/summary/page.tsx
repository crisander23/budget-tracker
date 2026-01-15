"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import EditModal from "./EditModal";
import ConfirmModal from "../components/ConfirmModal";
import type { BudgetRecord } from "../types/budget";

/* ================= TYPES ================= */

type CardColor = "blue" | "red" | "yellow" | "green";

/* ================= HELPERS ================= */

function formatMonth(month: string) {
  const [y, m] = month.split("-");
  return new Date(Number(y), Number(m) - 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

function formatDate(date: string | null) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function exportCSV(records: BudgetRecord[]) {
  const headers = ["Date", "Income", "Needs", "Wants", "Savings"];

  const rows = records.map(r => [
    r.entry_date ?? "",
    r.income,
    r.needs,
    r.wants,
    r.savings,
  ]);

  const csv = [headers, ...rows].map(r => r.join(",")).join("\n");

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "budget-history.csv";
  a.click();

  URL.revokeObjectURL(url);
}

/* ================= PAGE ================= */

export default function SummaryPage() {
  const [records, setRecords] = useState<BudgetRecord[]>([]);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [editing, setEditing] = useState<BudgetRecord | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
useEffect(() => {
  supabase.auth.getUser().then(({ data }) => {
    if (!data.user) {
      window.location.href = "/login";
    }
  });
}, []);

  /* -------- LOAD DATA -------- */
  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;

      const res = await supabase
        .from("budgets")
        .select("id, entry_date, income, needs, wants, savings")
        .eq("user_id", data.user.id)
        .is("deleted_at", null)
        .order("entry_date", { ascending: false });

      if (res.data) setRecords(res.data);
    }

    load();
  }, []);

  /* -------- MONTH OPTIONS -------- */
  const months = useMemo(() => {
    const set = new Set(
      records
        .filter(r => r.entry_date)
        .map(r => r.entry_date!.slice(0, 7))
    );
    return Array.from(set).sort().reverse();
  }, [records]);

  /* -------- FILTER -------- */
  const filtered = useMemo(() => {
    if (!selectedMonth) return records;
    return records.filter(
      r => r.entry_date && r.entry_date.startsWith(selectedMonth)
    );
  }, [records, selectedMonth]);

  /* -------- TOTALS -------- */
  const totals = useMemo(() => {
    return filtered.reduce(
      (a, r) => {
        a.income += r.income;
        a.needs += r.needs;
        a.wants += r.wants;
        a.savings += r.savings;
        return a;
      },
      { income: 0, needs: 0, wants: 0, savings: 0 }
    );
  }, [filtered]);

  /* -------- SOFT DELETE -------- */
  async function softDelete(id: string) {
    const { error } = await supabase
      .from("budgets")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    setRecords(r => r.filter(x => x.id !== id));
  }

  /* -------- EMPTY STATE -------- */
  if (records.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-6 rounded shadow text-center max-w-sm">
          <h2 className="text-xl font-bold mb-2">No data yet</h2>
          <p className="text-gray-600 mb-4">
            Add your first paycheck to see insights.
          </p>
          <a
            href="/"
            className="inline-block bg-green-600 text-white px-4 py-2 rounded"
          >
            Enter Pay
          </a>
        </div>
      </div>
    );
  }

  /* -------- UI -------- */
  return (
    <div className="bg-gray-100 min-h-screen p-4">
      <h1 className="text-2xl font-bold text-blue-700 mb-4">
        History & Summary
      </h1>

      {/* CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <Card title="Income" value={totals.income} color="blue" />
        <Card title="Needs" value={totals.needs} color="red" />
        <Card title="Wants" value={totals.wants} color="yellow" />
        <Card title="Savings" value={totals.savings} color="green" />
      </div>

      {/* ACTION BAR */}
      <div className="flex flex-wrap gap-2 mb-3">
        <select
          className="border p-2 rounded"
          value={selectedMonth}
          onChange={e => setSelectedMonth(e.target.value)}
        >
          <option value="">All Months</option>
          {months.map(m => (
            <option key={m} value={m}>
              {formatMonth(m)}
            </option>
          ))}
        </select>

        <button
          onClick={() => exportCSV(filtered)}
          className="bg-gray-700 text-white px-3 py-2 rounded"
        >
          Export CSV
        </button>

        <a
          href="/restore"
          className="bg-yellow-600 text-white px-3 py-2 rounded"
        >
          Restore Deleted
        </a>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-2">Date</th>
              <th className="p-2 text-right">Income</th>
              <th className="p-2 text-right">Needs</th>
              <th className="p-2 text-right">Wants</th>
              <th className="p-2 text-right">Savings</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id} className="border-t">
                <td className="p-2">{formatDate(r.entry_date)}</td>
                <td className="p-2 text-right">₱{r.income.toFixed(2)}</td>
                <td className="p-2 text-right">₱{r.needs.toFixed(2)}</td>
                <td className="p-2 text-right">₱{r.wants.toFixed(2)}</td>
                <td className="p-2 text-right">₱{r.savings.toFixed(2)}</td>
                <td className="p-2 flex gap-2 justify-end">
                  <button
                    onClick={() => setEditing(r)}
                    className="text-blue-600"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setConfirmDelete(r.id)}
                    className="text-red-600"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* EDIT MODAL */}
      {editing && (
        <EditModal
          record={editing}
          onClose={() => setEditing(null)}
          onSave={updated => {
            setRecords(r =>
              r.map(x => (x.id === updated.id ? updated : x))
            );
            setEditing(null);
          }}
        />
      )}

      {/* CONFIRM DELETE MODAL */}
      {confirmDelete && (
        <ConfirmModal
          title="Remove entry"
          message="Are you sure you want to remove this entry? You can restore it later."
          onCancel={() => setConfirmDelete(null)}
          onConfirm={async () => {
            await softDelete(confirmDelete);
            setConfirmDelete(null);
          }}
        />
      )}
    </div>
  );
}

/* ================= COMPONENTS ================= */

function Card({
  title,
  value,
  color,
}: {
  title: string;
  value: number;
  color: CardColor;
}) {
  const map: Record<CardColor, string> = {
    blue: "border-blue-600",
    red: "border-red-500",
    yellow: "border-yellow-500",
    green: "border-green-600",
  };

  return (
    <div className={`bg-white border-l-4 ${map[color]} p-3 rounded shadow`}>
      <p className="text-xs text-gray-500">{title}</p>
      <p className="text-lg font-bold">₱{value.toFixed(2)}</p>
    </div>
  );
}
