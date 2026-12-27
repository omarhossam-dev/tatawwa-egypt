"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type MonthlyStat = {
  month: string;
  added: number;
  finished: number;
};

export default function ImpactCharts({ data }: { data: MonthlyStat[] }) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-zinc-900 dark:text-white">
            الفعاليات المضافة والمنتهية خلال العام
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            مقارنة شهرية بين الفعاليات المضافة والفعاليات الموثّقة بعد التنفيذ
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            مضافة
          </span>
          <span className="flex items-center gap-1.5 text-teal-700 dark:text-teal-300">
            <span className="h-2.5 w-2.5 rounded-full bg-teal-500" />
            منتهية
          </span>
        </div>
      </div>

      <div className="h-72 w-full" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="added" name="مضافة" fill="#10b981" radius={[6, 6, 0, 0]} />
            <Bar dataKey="finished" name="منتهية" fill="#0d9488" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}