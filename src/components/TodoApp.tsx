import { useEffect, useState } from "react";

import {
  getTasks,
  createTask,
  deleteTask,
  updateTaskCompletion,
  type Task,
} from "../tasks";

function TodoApp() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);

  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const addTask = async () => {
    const text = task.trim();
    if (!task || isSaving) {
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      const savedTask = await createTask(text);

      setTasks((prev) => {
        return [...prev, savedTask];
      });

      setTask("");
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Something went wrong!");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleTask = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;

    setTask(value);
  };

  useEffect(() => {
    const loadTasks = async () => {
      setLoading(true);
      setError("");

      try {
        const savedTasks = await getTasks();

        setTasks(savedTasks);
      } catch (error) {
        if (error instanceof Error) {
          setError(error.message);
        } else {
          setError("Something went wrong");
        }
      } finally {
        setLoading(false);
      }
    };

    loadTasks();
  }, []);

  const handleIsCompletedToggle = async (clickedTask: Task) => {
    const nextIsCompleted = !clickedTask.isCompleted;
    setError("");

    try {
      await updateTaskCompletion(clickedTask.id, nextIsCompleted);

      setTasks((prev) =>
        prev.map((item) => {
          if (item.id === clickedTask.id) {
            return { ...item, isCompleted: nextIsCompleted };
          } else {
            return item;
          }
        }),
      );
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Failed to update task completion");
      }
    }
  };

  const handleDelete = async (taskId: number) => {
    setError("");

    try {
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((item) => item.id !== taskId));
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Something went wrong!");
      }
    }
  };

  return (
    <>
      <div className="add-task-container">
        <input
        style={{width:"86.4%"}}
          type="text"
          placeholder="Enter task.."
          value={task}
          onChange={handleTask}
          disabled={isSaving}
          className="base-input"
        />{" "}
        <button
         style={{width:"12%"}}
          className="base-btn"
          onClick={addTask}
          disabled={isSaving || !task.trim()}
        >
          {isSaving ? "Saving.." : "Add"}
        </button>
      </div>

      {error && <p role="alert">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !error && (
        <table className="task-table">
          <thead>
            <tr>
              <th>Tasks</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td>
                  <p
                    style={{
                      textDecoration: task.isCompleted
                        ? "line-through"
                        : "none",
                    }}
                  >
                    {task.text}
                  </p>
                </td>
                <td>
                  <tbody>
                    <td style={{ padding: "3px", border: "0" }}>
                      <button
                        className="base-btn-table"
                        onClick={() => handleIsCompletedToggle(task)}
                      >
                        {task.isCompleted ? "Undo" : "Done"}
                      </button>
                    </td>
                    <td style={{ padding: "3px", border: "none" }}>
                      <button
                        className="base-btn-table btn-danger"
                        onClick={() => handleDelete(task.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tbody>
                </td>
              </tr>
            ))}
            {tasks.length === 0 && (
              <tr>
                <td colSpan={2}>
                  <div className="empty-state">
                    <p>No Task Added</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </>
  );
}

export default TodoApp;
