import { useEffect, useState } from "react";
import { createTask, getTasks, type Task } from "./tasks";

function App() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);

  const [isSaving, setIsSaving] = useState(false);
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

  const handleDelete = (taskId: number) => {
    setTasks((prev) => {
      return prev.filter((item) => {
        return item.id !== taskId;
      });
    });
  };

  useEffect(() => {
    const loadTasks = async () => {
      const savedTasks = await getTasks();

      setTasks(savedTasks);
    };

    loadTasks();
  }, []);

  return (
    <>
      <h3>ANEO CRUD APP</h3>
      <hr />
      <input
        type="text"
        placeholder="Enter task.."
        value={task}
        onChange={handleTask}
        disabled={isSaving}
      />{" "}
      <button onClick={addTask} disabled={isSaving || !task.trim()}>
        {isSaving ? "Saving.." : "Add"}
      </button>
      {error && <p role="alert">{error}</p>}
      <hr />
      {tasks.map((task) => (
        <p key={task.id}>
          {task.text}{" "}
          <button onClick={() => handleDelete(task.id)}>Delete</button>{" "}
        </p>
      ))}
    </>
  );
}

export default App;
