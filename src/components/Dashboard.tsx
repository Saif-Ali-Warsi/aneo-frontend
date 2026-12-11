import { useEffect, useState } from "react";
import { getTaskStats, type TaskStats } from "../tasks";

function Dashboard() {
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await getTaskStats();
        setStats(data);
      } catch (error) {
        if (error instanceof Error) {
          setError(error.message);
        } else {
          setError("Something went wrong");
        }
      }
    }

    loadStats();
  }, []);

  if (error) {
    return <p role="alert">{error}</p>;
  }

  if (stats === null) {
    return <p>Loading task stats...</p>;
  }

  return (
    <>
      <h3>Tasks Details</h3>
      <hr />
      <div className="dash-container">
        <div className="dash-card">
          Tasks <hr /> {stats.totalTasks}
        </div>
        <div className="dash-card">
          Pending Tasks <hr /> {stats.pendingTasks}
        </div>
        <div className="dash-card">
          Completed Tasks <hr /> {stats.completedTasks}
        </div>
        <div className="dash-card">
          Completion Rate <hr /> {stats.completionRate}%
        </div>
      </div>
    </>
  );
}

export default Dashboard;
