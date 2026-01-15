"use client";

import { useState } from "react";
import { supabase } from "../lib/supabase";
import type { BudgetRecord } from "../types/budget";


export default function EditModal({
  record,
  onClose,
  onSave,
}: {
  record: BudgetRecord;
  onClose: () => void;
  onSave: (updated: BudgetRecord) => void;

}) {
  const [income, setIncome] = useState<number>(record.income);

  async function save() {
    const updated = {
      income,
      needs: income * 0.5,
      wants: income * 0.3,
      savings: income * 0.2,
      updated_at: new Date().toISOString(),
    };

    await supabase
      .from("budgets")
      .update(updated)
      .eq("id", record.id);

    onSave({ ...record, ...updated });
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-5 rounded shadow w-full max-w-sm">
        <h2 className="font-bold mb-4">Edit Entry</h2>

        <label className="block mb-2">Income</label>
        <input
          type="number"
          value={income}
          onChange={e => setIncome(Number(e.target.value))}
          className="border p-2 w-full mb-4"
        />

        <div className="flex gap-2 justify-end">
          <button onClick={onClose}>Cancel</button>
          <button
            onClick={save}
            className="bg-blue-600 text-white px-3 py-1 rounded"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
