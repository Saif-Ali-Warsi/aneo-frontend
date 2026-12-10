import { useEffect, useState } from "react";
import { getTasks } from "../tasks";

function Dashboard() {
  const [taskCount, setTaskCount] = useState(0);

  useEffect(() => {
    const loadTasks = async () => {
      const response = await getTasks();

      setTaskCount(response.length);
    };

    loadTasks();
  }, []);

  return (
    <>
      <h3>Tasks Details</h3>
      <hr />
      <div className="dash-container">
        <div className="dash-card">
          Tasks <hr /> {taskCount}
        </div>
        <div className="dash-card">
          Pending Tasks <hr /> 30
        </div>
        <div className="dash-card">
          Completed Tasks <hr /> 20
        </div>
      </div>
    </>
  );
}

export default Dashboard;
