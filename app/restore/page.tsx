"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { BudgetRecord } from "../types/budget";

export default function RestorePage() {
  const [records, setRecords] = useState<BudgetRecord[]>([]);
  const [loading, setLoading] = useState(true);
useEffect(() => {
  supabase.auth.getUser().then(({ data }) => {
    if (!data.user) {
      window.location.href = "/login";
    }
  });
}, []);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;

      const res = await supabase
        .from("budgets")
        .select("*")
        .eq("user_id", data.user.id)
        .not("deleted_at", "is", null)
        .order("deleted_at", { ascending: false });

      setRecords(res.data || []);
      setLoading(false);
    }

    load();
  }, []);

  async function restore(id: string) {
  const { error } = await supabase
    .from("budgets")
    .update({ deleted_at: null })
    .eq("id", id);

  if (error) {
    alert(error.message);
    return;
  }

  setRecords(r => r.filter(x => x.id !== id));
}


  if (loading) {
    return <p className="p-4">Loading…</p>;
  }

  if (records.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-6 rounded shadow text-center">
          <h2 className="text-xl font-bold mb-2">Nothing to restore</h2>
          <p className="text-gray-600">No deleted entries found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-100 min-h-screen p-4">
      <h1 className="text-2xl font-bold mb-4">Restore Deleted Entries</h1>

      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-2">Date</th>
              <th className="p-2 text-right">Income</th>
              <th className="p-2 text-right">Savings</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {records.map(r => (
              <tr key={r.id} className="border-t">
                <td className="p-2">{r.entry_date ?? "—"}</td>
                <td className="p-2 text-right">₱{r.income.toFixed(2)}</td>
                <td className="p-2 text-right">₱{r.savings.toFixed(2)}</td>
                <td className="p-2 text-right">
                  <button
                    onClick={() => restore(r.id)}
                    className="text-green-600 font-semibold"
                  >
                    Restore
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
