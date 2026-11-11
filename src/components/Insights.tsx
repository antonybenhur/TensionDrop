import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCheck,
  Timer,
  Wind,
} from "lucide-react";
import type { Completed, Entry } from "../lib/store";
import { localDate } from "../lib/store";

export default function Insights({
  completed,
  entries,
}: {
  completed: Completed[];
  entries: Entry[];
}) {
  const [range, setRange] = useState(7);
  const [sample, setSample] = useState(false);
  const [anchor] = useState(() => Date.now());
  const totalSeconds = completed.reduce((sum, item) => sum + item.seconds, 0);
  const data = Array.from({ length: range }, (_, i) => {
    const day = new Date(anchor);
    day.setDate(day.getDate() - range + i + 1);
    const date = localDate(day);
    const dayCompleted = completed.filter(
      (v) => localDate(new Date(v.at)) === date,
    );
    return {
      day: day.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      }),
      resets: sample ? [4, 7, 5, 9, 6, 8, 10][i % 7] : dayCompleted.length,
      stress: sample
        ? [7, 5, 6, 4, 5, 3, 3][i % 7]
        : entries.find((v) => v.date === date)?.mood,
    };
  });
  return (
    <div className="insights-page">
      <div className="page-intro">
        <span className="eyebrow">THE BIGGER PICTURE</span>
        <h1>Little pauses add up.</h1>
        <p>A little perspective on the time you make for yourself.</p>
      </div>
      <div className="insight-stats">
        <div>
          <CheckCheck />
          <strong>{completed.length}</strong>
          <span>Resets completed</span>
        </div>
        <div>
          <Timer />
          <strong>
            {totalSeconds > 0 && totalSeconds < 60
              ? "<1"
              : Math.round(totalSeconds / 60)}{" "}
            <small>min</small>
          </strong>
          <span>Time for yourself</span>
        </div>
        <div>
          <CalendarDays />
          <strong>
            {new Set(completed.map((v) => localDate(new Date(v.at)))).size}
          </strong>
          <span>Days with a pause</span>
        </div>
      </div>
      <section className="chart-panel">
        <div className="section-heading">
          <div>
            <h2>
              Your reset rhythm <ArrowUpRight size={17} />
            </h2>
            <p>
              {sample
                ? "Sample data · a preview of your future insights"
                : "Completed resets per day"}
            </p>
          </div>
          <div className="segmented">
            {[7, 30, 90].map((n) => (
              <button
                key={n}
                className={range === n ? "active" : ""}
                onClick={() => setRange(n)}
              >
                {n} days
              </button>
            ))}
          </div>
        </div>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 20, right: 15, left: -30, bottom: 10 }}
            >
              <defs>
                <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#b4c998" stopOpacity={0.24} />
                  <stop offset="1" stopColor="#b4c998" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                stroke="#303a32"
                strokeDasharray="3 6"
              />
              <XAxis
                dataKey="day"
                tick={{ fill: "#a2aca3", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                minTickGap={40}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "#a2aca3", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: "#202a23",
                  border: "1px solid #485443",
                  borderRadius: 10,
                  color: "#f0f0e8",
                }}
              />
              <Area
                type="monotone"
                dataKey="resets"
                name="Resets"
                stroke="#b4c998"
                fill="url(#chart-fill)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        {completed.length === 0 && !sample && (
          <div className="chart-empty">
            <Wind />
            <h3>Your first pause is the beginning.</h3>
            <p>Complete a reset to start seeing your rhythm here.</p>
          </div>
        )}
        <button className="text-button" onClick={() => setSample((v) => !v)}>
          {sample ? "Show my data" : "Explore with sample data"}{" "}
          <ArrowUpRight size={15} />
        </button>
      </section>
    </div>
  );
}
