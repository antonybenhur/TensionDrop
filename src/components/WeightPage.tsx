import { useState } from "react";
import { ArrowDownToLine, Check, Scale, Trash2 } from "lucide-react";
import { localDate, useStored, type Entry } from "../lib/store";
export default function WeightPage({
  entries,
  onEntries,
  now,
}: {
  entries: Entry[];
  onEntries: (entries: Entry[]) => void;
  now: number;
}) {
  const [unit, setUnit] = useStored<"kg" | "lb">("weightUnit", "kg");
  const [goal, setGoal] = useStored<number | null>("weightGoal", null);
  const [date, setDate] = useState(localDate());
  const [value, setValue] = useState("");
  const [note, setNote] = useState("");
  const [goalInput, setGoalInput] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [range, setRange] = useState(30);
  const logs = entries
    .filter((e) => typeof e.weight === "number")
    .sort((a, b) => a.date.localeCompare(b.date));
  const latest = logs.at(-1);
  const first = logs[0];
  const display = (kg: number) => (unit === "lb" ? kg * 2.2046226218 : kg);
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const kg = Number(value) / (unit === "lb" ? 2.2046226218 : 1);
    if (
      !value ||
      !Number.isFinite(kg) ||
      kg <= 0 ||
      kg > 700 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      date > localDate()
    ) {
      setError(
        "Choose a valid date through today and a weight above zero, up to 700 kg equivalent.",
      );
      return;
    }
    const existing = entries.find((e) => e.date === date);
    onEntries([
      ...entries.filter((e) => e.date !== date),
      {
        ...existing,
        date,
        weight: Math.round(kg * 1000) / 1000,
        weightNote: note.trim(),
      },
    ]);
    setError("");
    setStatus("Weight saved. Any check-in for this date has been preserved.");
    setValue("");
    setNote("");
  };
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - range + 1);
  const visible = logs.filter(
    (e) => range === 0 || e.date >= localDate(cutoff),
  );
  const numbers = visible.map((e) => display(e.weight!));
  const low = Math.min(...numbers) - 1,
    high = Math.max(...numbers) + 1;
  const points = visible.map((e, i) => {
    const start = Date.parse(`${visible[0].date}T12:00:00`),
      end = Date.parse(`${visible.at(-1)!.date}T12:00:00`);
    return {
      x:
        50 +
        (end === start
          ? 250
          : ((Date.parse(`${e.date}T12:00:00`) - start) / (end - start)) * 500),
      y: 180 - ((display(e.weight!) - low) / (high - low)) * 140,
      date: e.date,
      value: display(e.weight!),
      index: i,
    };
  });
  const remove = (date: string) =>
    onEntries(
      entries.map((e) => {
        if (e.date !== date) return e;
        const { weight: _, weightNote: __, ...rest } = e;
        return rest;
      }),
    );
  const exportLog = () => {
    const csv = [
      "Date,Weight (kg),Note",
      ...logs.map(
        (e) =>
          `${e.date},${e.weight},"${(e.weightNote ?? "").replaceAll('"', '""')}"`,
      ),
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `tensiondrop-weight-${localDate()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="tracker-page weight-page">
      <header className="tracker-heading">
        <div>
          <span className="eyebrow">
            <Scale size={14} /> YOUR WEIGHT JOURNAL
          </span>
          <h1>A little perspective.</h1>
          <p>A clear record, without a judgement attached.</p>
        </div>
        <div className="weight-header-controls">
          <label>
            Units
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value as "kg" | "lb")}
            >
              <option value="kg">kg</option>
              <option value="lb">lb</option>
            </select>
          </label>
          <button
            className="button secondary"
            disabled={!logs.length}
            onClick={exportLog}
          >
            <ArrowDownToLine size={15} /> Export CSV
          </button>
        </div>
      </header>
      <div className="weight-stats">
        <div>
          <span>Latest entry</span>
          <strong>
            {latest ? display(latest.weight!).toFixed(1) : "—"}
            <small>{unit}</small>
          </strong>
          <p>
            {latest
              ? new Date(`${latest.date}T12:00:00`).toLocaleDateString()
              : "Your first check-in starts here"}
          </p>
        </div>
        <div>
          <span>Change since first entry</span>
          <strong>
            {latest && first
              ? `${display(latest.weight! - first.weight!) > 0 ? "+" : ""}${display(latest.weight! - first.weight!).toFixed(1)}`
              : "—"}
            <small>{unit}</small>
          </strong>
          <p>{logs.length} entries logged</p>
        </div>
        <div>
          <span>Your optional goal</span>
          <strong>
            {goal ? display(goal).toFixed(1) : "—"}
            <small>{unit}</small>
          </strong>
          <p>
            {goal && latest
              ? `${Math.abs(display(latest.weight! - goal)).toFixed(1)} ${unit} from your goal`
              : "Set only if it is useful to you"}
          </p>
        </div>
      </div>
      <div className="weight-content-grid">
        <section className="weight-chart-panel">
          <div className="section-heading">
            <div>
              <span className="eyebrow">THE LONGER VIEW</span>
              <h2>Your weight over time.</h2>
            </div>
            <div className="library-filters">
              {[7, 30, 0].map((n) => (
                <button
                  key={n}
                  aria-pressed={range === n}
                  onClick={() => setRange(n)}
                >
                  {n ? `${n} days` : "All time"}
                </button>
              ))}
            </div>
          </div>
          {visible.length ? (
            <>
              <svg
                className="weight-chart"
                viewBox="0 0 600 230"
                role="img"
                aria-label={`Weight chart: ${visible.length} entries, from ${numbers[0].toFixed(1)} to ${numbers.at(-1)!.toFixed(1)} ${unit}`}
              >
                <line x1="50" x2="550" y1="180" y2="180" stroke="#526444" />
                {[0, 1, 2].map((i) => {
                  const y = 40 + i * 70;
                  return (
                    <g key={i}>
                      <line x1="50" x2="550" y1={y} y2={y} stroke="#52644444" />
                      <text x="40" y={y + 4} textAnchor="end">
                        {(high - ((high - low) * i) / 2).toFixed(1)}
                      </text>
                    </g>
                  );
                })}
                <polyline
                  points={points.map((p) => `${p.x},${p.y}`).join(" ")}
                  fill="none"
                  stroke="#c0d6a2"
                  strokeWidth="2"
                />
                {points.map((p) => (
                  <circle key={p.date} cx={p.x} cy={p.y} r="4" fill="#c0d6a2">
                    <title>
                      {p.date}: {p.value.toFixed(1)} {unit}
                    </title>
                  </circle>
                ))}
                <text x="50" y="210">
                  {visible[0].date}
                </text>
                <text x="550" y="210" textAnchor="end">
                  {visible.at(-1)!.date}
                </text>
              </svg>
              <p className="tracker-footnote">
                Each point is a real entry. Day-to-day changes can vary.
              </p>
            </>
          ) : (
            <div className="tracker-empty">
              <Scale size={35} strokeWidth={1} />
              <h3>A few check-ins tell a story.</h3>
              <p>
                {logs.length
                  ? "No entries in this date range."
                  : "Log your first weight to start your chart."}
              </p>
            </div>
          )}
        </section>
        <section className="weight-entry-panel">
          <span className="eyebrow">A SMALL CHECK-IN</span>
          <h2>Log your weight.</h2>
          <form onSubmit={save}>
            <label>
              Date
              <input
                type="date"
                value={date}
                max={localDate()}
                required
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <label>
              Weight ({unit})
              <input
                type="number"
                value={value}
                min="0.1"
                step="0.1"
                required
                placeholder={unit === "kg" ? "72.5" : "160.0"}
                onChange={(e) => setValue(e.target.value)}
              />
            </label>
            <label>
              A note, if you like
              <textarea
                rows={2}
                value={note}
                maxLength={240}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Something you want to remember…"
              />
            </label>
            <p className="form-error" role="alert">
              {error}
            </p>
            <button className="button primary" type="submit">
              Save entry <Check size={15} />
            </button>
            <p className="tracker-footnote" role="status">
              {status || "An entry for the same date will be updated."}
            </p>
          </form>
          <details className="weight-goal-editor">
            <summary>Set or change a personal goal</summary>
            <label>
              Goal ({unit})
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
              />
            </label>
            <div>
              <button
                className="button secondary"
                onClick={() => {
                  const kg =
                    Number(goalInput) / (unit === "lb" ? 2.2046226218 : 1);
                  if (Number.isFinite(kg) && kg > 0 && kg <= 700) {
                    setGoal(kg);
                    setGoalInput("");
                    setError("");
                  } else
                    setError(
                      "Enter a valid goal above zero, up to 700 kg equivalent.",
                    );
                }}
              >
                Save goal
              </button>
              {goal && (
                <button className="text-button" onClick={() => setGoal(null)}>
                  Remove goal
                </button>
              )}
            </div>
          </details>
        </section>
      </div>
      <section className="weight-history">
        <div className="planner-section-heading">
          <h2>Your entries.</h2>
          <span>{logs.length} check-ins</span>
        </div>
        {logs.length ? (
          <div className="tracking-table-wrap">
            <table className="tracking-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Weight ({unit})</th>
                  <th>Note</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {[...logs].reverse().map((e) => (
                  <tr key={e.date}>
                    <td>
                      {new Date(`${e.date}T12:00:00`).toLocaleDateString()}
                    </td>
                    <td>
                      {display(e.weight!).toFixed(1)} {unit}
                    </td>
                    <td>{e.weightNote || "—"}</td>
                    <td>
                      <div className="weight-log-actions">
                        <button
                          className="text-button"
                          onClick={() => {
                            setDate(e.date);
                            setValue(display(e.weight!).toFixed(1));
                            setNote(e.weightNote ?? "");
                            setStatus("Editing the selected date.");
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="icon-button"
                          aria-label={`Delete weight entry ${e.date}`}
                          onClick={() => remove(e.date)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="tracker-footnote">
            Your saved entries will appear here.
          </p>
        )}
      </section>
    </div>
  );
}
