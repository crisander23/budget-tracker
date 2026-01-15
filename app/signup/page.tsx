"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { Line, Doughnut } from "react-chartjs-2";
import "chart.js/auto";

type Budget = {
  entry_date: string;
  income: number;
  savings: number;
};

export default function SummaryPage() {
  const [data, setData] = useState<Budget[]>([]);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("budgets")
      .select("entry_date,income,savings")
      .eq("user_id", user.id);

    setData(data || []);
  }

  const totalIncome = data.reduce((a, b) => a + b.income, 0);
  const totalSavings = data.reduce((a, b) => a + b.savings, 0);

  /* Chart Data */
  const labels = data.map(d => d.entry_date);
  const incomeSeries = data.map(d => d.income);
  const savingsSeries = data.map(d => d.savings);

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">

      {/* KPI ROW */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <KPI title="Total Income" value={`₱${totalIncome.toLocaleString()}`} />
        <KPI title="Total Savings" value={`₱${totalSavings.toLocaleString()}`} />
        <KPI title="Entries" value={data.length.toString()} />
        <KPI title="Avg Income" value={`₱${(totalIncome / (data.length || 1)).toFixed(0)}`} />
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2">
          <h3 className="font-medium mb-4">Income vs Savings</h3>
          <Line
            data={{
              labels,
              datasets: [
                {
                  label: "Income",
                  data: incomeSeries,
                  fill: true,
                  backgroundColor: "rgba(91,91,214,0.15)",
                  borderColor: "#5b5bd6",
                },
                {
                  label: "Savings",
                  data: savingsSeries,
                  fill: true,
                  backgroundColor: "rgba(34,197,94,0.15)",
                  borderColor: "#22c55e",
                },
              ],
            }}
          />
        </div>

        <div className="card">
          <h3 className="font-medium mb-4">Allocation</h3>
          <Doughnut
            data={{
              labels: ["Savings", "Spent"],
              datasets: [
                {
                  data: [totalSavings, totalIncome - totalSavings],
                  backgroundColor: ["#22c55e", "#5b5bd6"],
                },
              ],
            }}
          />
        </div>
      </div>
    </div>
  );
}

function KPI({ title, value }: { title: string; value: string }) {
  return (
    <div className="card">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-2xl font-semibold mt-1">{value}</p>
    </div>
  );
}
