import { useState } from "react";

type Task = {
  id: number;
  text: string;
};

function App() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);

  const addTask = () => {
    if (task === "") {
      return;
    }

    const addNewTask = {
      id: Date.now(),
      text: task,
    };

    setTasks((prev) => {
      return [...prev, addNewTask];
    });

    setTask("");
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

  return (
    <>
      <h3>ANEO CRUD APP</h3>
      <hr />
      <input
        type="text"
        placeholder="Enter task.."
        value={task}
        onChange={handleTask}
      />{" "}
      <button onClick={addTask}>Add</button>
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
