import { useEffect, useState } from "react";
import { getTaskStats, type TaskStats } from "../tasks";
import "./Dashboard.css";

function Dashboard() {
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await getTaskStats();
        setStats(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      }
    }

    loadStats();
  }, []);

  if (error) {
    return (
      <main className="dash-shell">
        <p className="dash-alert" role="alert">
          {error}
        </p>
      </main>
    );
  }

  if (stats === null) {
    return (
      <main className="dash-shell">
        <div className="dash-header">
          <h1 className="dash-title">Tasks Details</h1>
          <p className="dash-subtitle">Loading task stats...</p>
        </div>
        <div className="dash-container" aria-busy="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="dash-card is-skeleton" />
          ))}
        </div>
      </main>
    );
  }

  const clampedRate = Math.max(0, Math.min(100, stats.completionRate));

  const cards = [
    {
      label: "Tasks",
      value: stats.totalTasks,
      tone: "cyan",
      hint: "Total recorded",
    },
    {
      label: "Pending Tasks",
      value: stats.pendingTasks,
      tone: "amber",
      hint: "Still to do",
    },
    {
      label: "Completed Tasks",
      value: stats.completedTasks,
      tone: "teal",
      hint: "Finished",
    },
    {
      label: "Completion Rate",
      value: `${stats.completionRate}%`,
      tone: "orange",
      hint: "Overall progress",
    },
  ];

  return (
    <main className="dash-shell">
      <header className="dash-header">
        <div>
          <h1 className="dash-title">Tasks Details</h1>
          <p className="dash-subtitle">
            {stats.completedTasks} of {stats.totalTasks} completed
          </p>
        </div>
        <span className="dash-rate-pill">{stats.completionRate}%</span>
      </header>

      <section className="dash-progress" aria-label="Completion progress">
        <div className="dash-progress-track">
          <div
            className="dash-progress-fill"
            style={{ width: `${clampedRate}%` }}
          />
        </div>
      </section>

      <div className="dash-container">
        {cards.map((card) => (
          <div key={card.label} className={`dash-card tone-${card.tone}`}>
            <span className="dash-card-label">{card.label}</span>
            <strong className="dash-card-value">{card.value}</strong>
            <span className="dash-card-hint">{card.hint}</span>
          </div>
        ))}
      </div>
    </main>
  );
}

export default Dashboard;
