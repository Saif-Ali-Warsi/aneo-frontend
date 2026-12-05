export type Task = {
  id: number;
  text: string;
};

export async function createTask(text: string): Promise<Task> {
  const response = await fetch("http://localhost:3000/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    throw new Error("Failed to Save");
  }

  return response.json();
}

export async function getTasks(): Promise<Task[]> {
  const response = await fetch("http://localhost:3000/tasks");

  if (!response.ok) {
    throw new Error("Failed to fetch Tasks");
  }

  return response.json();
}
