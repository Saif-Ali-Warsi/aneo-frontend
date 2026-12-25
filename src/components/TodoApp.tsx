import { useEffect, useState } from "react";

import {
  getTasks,
  createTask,
  deleteTask,
  updateTaskCompletion,
  type Task,
} from "../tasks";

import "./TodoApp.css"

function TodoApp() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);

  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const addTask = async () => {
    const text = task.trim();
    if (!text || isSaving) {
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      const savedTask = await createTask(text);
      setTasks((prev) => [...prev, savedTask]);
      setTask("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong!");
    } finally {
      setIsSaving(false);
    }
  };

  const handleTask = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTask(event.target.value);
  };

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void addTask();
  };

  useEffect(() => {
    const loadTasks = async () => {
      setLoading(true);
      setError("");

      try {
        const savedTasks = await getTasks();
        setTasks(savedTasks);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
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
        prev.map((item) =>
          item.id === clickedTask.id
            ? { ...item, isCompleted: nextIsCompleted }
            : item,
        ),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update task completion",
      );
    }
  };

  const handleDelete = async (taskId: number) => {
    setError("");

    try {
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((item) => item.id !== taskId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong!");
    }
  };

  const completedCount = tasks.filter((item) => item.isCompleted).length;

  return (
    <main className="todo-shell">
      <header className="todo-header">
        <div>
          <h1 className="todo-title">Tasks</h1>
          <p className="todo-subtitle">
            {tasks.length === 0
              ? "Nothing queued yet"
              : `${completedCount} of ${tasks.length} completed`}
          </p>
        </div>
      </header>

      {error && (
        <p className="todo-alert" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="todo-status">Loading...</p>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <p>No Task Added</p>
          <span>Add a task below to get started.</span>
        </div>
      ) : (
        <ul className="task-list" aria-label="Tasks">
          {tasks.map((item) => (
            <li
              key={item.id}
              className={`task-card ${item.isCompleted ? "is-completed" : ""}`}
            >
              <button
                type="button"
                className="task-toggle"
                onClick={() => handleIsCompletedToggle(item)}
                aria-pressed={item.isCompleted}
              >
                <span className="task-check" aria-hidden="true">
                  {item.isCompleted ? "✓" : ""}
                </span>
                <span className="task-text">{item.text}</span>
              </button>

              <div className="task-actions">
                <button
                  type="button"
                  className="base-btn-table"
                  onClick={() => handleIsCompletedToggle(item)}
                >
                  {item.isCompleted ? "Undo" : "Done"}
                </button>
                <button
                  type="button"
                  className="base-btn-table btn-danger"
                  onClick={() => handleDelete(item.id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form className="add-task-dock" onSubmit={handleFormSubmit}>
        <div className="add-task-container">
          <input
            type="text"
            placeholder="Enter task..."
            value={task}
            onChange={handleTask}
            disabled={isSaving}
            enterKeyHint="done"
            aria-label="New task"
            className="base-input"
          />
          <button
            type="submit"
            className="base-btn"
            disabled={isSaving || !task.trim()}
          >
            {isSaving ? "Saving..." : "Add"}
          </button>
        </div>
      </form>
    </main>
  );
}

export default TodoApp;
