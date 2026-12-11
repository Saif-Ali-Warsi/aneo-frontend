const API_BASE_URL = import.meta.env.PROD ? "/api" : "http://localhost:3000";

export type Task = {
  id: number;
  text: string;
  isCompleted?: boolean;
};

export type TaskStats = {
  totalTasks: number;
  pendingTasks: number;
  completedTasks: number;
  completionRate: number;
};

export async function createTask(text: string): Promise<Task> {
  const response = await fetch(`${API_BASE_URL}/tasks`, {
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
  const response = await fetch(`${API_BASE_URL}/tasks`);

  if (!response.ok) {
    throw new Error("Failed to fetch Tasks");
  }

  return response.json();
}

export const deleteTask = async (id: number): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
    method: "DELETE",
  });

  if (!response.ok && response.status !== 404) {
    throw new Error("Failed to Delete!");
  }
};

export async function updateTaskCompletion(
  id: number,
  isCompleted: boolean,
): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isCompleted: isCompleted }),
  });

  if (!response.ok) {
    throw new Error("Failed to update task completion");
  }
}

export async function getTaskStats(): Promise<TaskStats> {
  const response = await fetch(`${API_BASE_URL}/tasks/stats`);

  if (!response.ok) {
    throw new Error("Failed to load task stats");
  }

  return response.json();
}
