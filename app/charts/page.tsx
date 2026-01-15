"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { Line, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  ArcElement,
  Tooltip,
  Legend
);

export default function ChartsPage() {
  const [labels, setLabels] = useState<string[]>([]);
  const [income, setIncome] = useState<number[]>([]);
  const [savings, setSavings] = useState<number[]>([]);
  const [totals, setTotals] = useState({ needs: 0, wants: 0, savings: 0 });
useEffect(() => {
  supabase.auth.getUser().then(({ data }) => {
    if (!data.user) {
      window.location.href = "/login";
    }
  });
}, []);

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("budgets")
        .select("entry_date, income, savings, needs, wants")
        .eq("user_id", user.id);

      if (!data) return;

      const map: Record<string, { income: number; savings: number }> = {};
      let n = 0, w = 0, s = 0;

      data.forEach(r => {
        if (!r.entry_date) return;
        const m = r.entry_date.slice(0, 7);
        map[m] ??= { income: 0, savings: 0 };
        map[m].income += r.income;
        map[m].savings += r.savings;

        n += r.needs;
        w += r.wants;
        s += r.savings;
      });

      const months = Object.keys(map).sort();
      setLabels(months);
      setIncome(months.map(m => map[m].income));
      setSavings(months.map(m => map[m].savings));
      setTotals({ needs: n, wants: w, savings: s });
    }

    load();
  }, []);

  return (
    <div className="bg-gray-100 min-h-screen p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="bg-white p-6 rounded shadow">
          <h2 className="font-bold mb-4">Income vs Savings</h2>
          <Line
            data={{
              labels,
              datasets: [
                {
                  label: "Income",
                  data: income,
                  borderColor: "#005a9c",
                  backgroundColor: "rgba(0,90,156,0.1)",
                  fill: true,
                },
                {
                  label: "Savings",
                  data: savings,
                  borderColor: "#4caf50",
                  backgroundColor: "rgba(76,175,80,0.1)",
                  fill: true,
                },
              ],
            }}
          />
        </div>

        <div className="bg-white p-6 rounded shadow max-w-md">
          <h2 className="font-bold mb-4 text-center">
            Overall Allocation
          </h2>
          <Doughnut
            data={{
              labels: ["Needs", "Wants", "Savings"],
              datasets: [
                {
                  data: [totals.needs, totals.wants, totals.savings],
                  backgroundColor: ["#f44336", "#ffc107", "#4caf50"],
                },
              ],
            }}
          />
        </div>
      </div>
    </div>
  );
}
