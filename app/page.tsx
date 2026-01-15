"use client";

import { useState, useEffect } from "react";
import { supabase } from "./lib/supabase";

export default function EnterPayPage() {
  const [income, setIncome] = useState("");
  const [payDate, setPayDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [payPeriod, setPayPeriod] = useState("15");
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null);
    });
  }, []);

  async function handleSubmit() {
    if (!userId) return;

    const incomeNum = Number(income);

    await supabase.from("budgets").insert({
      user_id: userId,
      income: incomeNum,
      needs: incomeNum * 0.5,
      wants: incomeNum * 0.3,
      savings: incomeNum * 0.2,
      entry_date: payDate,
    });

    setIncome("");
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-md mx-auto bg-white p-6 mt-10 rounded shadow">
        <h1 className="text-2xl font-bold text-center text-blue-700 mb-6">
          Enter Your Pay
        </h1>

        <div className="mb-4">
          <label className="block font-bold mb-1">Date of Paycheck</label>
          <input
            type="date"
            className="w-full border p-2 rounded"
            value={payDate}
            onChange={(e) => setPayDate(e.target.value)}
          />
        </div>

        <div className="mb-4">
          <label className="block font-bold mb-1">Pay Period Ending On</label>
          <select
            className="w-full border p-2 rounded"
            value={payPeriod}
            onChange={(e) => setPayPeriod(e.target.value)}
          >
            <option value="15">15th of the month</option>
            <option value="30">30th of the month</option>
          </select>
        </div>

        <div className="mb-6">
          <label className="block font-bold mb-1">
            Take Home Pay (₱)
          </label>
          <input
            type="number"
            className="w-full border p-2 rounded"
            value={income}
            onChange={(e) => setIncome(e.target.value)}
          />
        </div>

        <button
          onClick={handleSubmit}
          className="w-full bg-green-600 text-white py-3 rounded font-bold hover:bg-green-700"
        >
          Calculate Budget
        </button>
      </div>
    </div>
  );
}
