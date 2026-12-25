import { useEffect, useRef, useState } from "react";

import {
  getTasks,
  createTask,
  deleteTask,
  updateTaskCompletion,
  type Task,
} from "../tasks";

import "./TodoApp.css";

const SWIPE_REVEAL_PX = 96;
const SWIPE_AUTO_OPEN_PX = 64;
const SWIPE_DIRECT_DELETE_PX = 165;

type TaskTab = "incomplete" | "completed";

interface SwipeState {
  taskId: number;
  startX: number;
  startY: number;
  offsetX: number;
  lockedAxis: "x" | "y" | null;
}

function TodoApp() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeTab, setActiveTab] = useState<TaskTab>("incomplete");

  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Delete confirmation modal state
  const [pendingDeleteTask, setPendingDeleteTask] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Swipe-to-delete state
  const [openSwipeId, setOpenSwipeId] = useState<number | null>(null);
  const [dragOffset, setDragOffset] = useState<{
    id: number;
    x: number;
  } | null>(null);
  const swipeRef = useRef<SwipeState | null>(null);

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
      setActiveTab("incomplete");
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
    setError("");

    try {
      const nextIsCompleted = !clickedTask.isCompleted;
      await updateTaskCompletion(clickedTask.id, nextIsCompleted);
      setTasks((prev) =>
        prev.map((item) =>
          item.id === clickedTask.id
            ? { ...item, isCompleted: nextIsCompleted }
            : item,
        ),
      );
      setOpenSwipeId(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update task completion",
      );
    }
  };

  const requestDelete = (targetTask: Task) => {
    setOpenSwipeId(null);
    setPendingDeleteTask(targetTask);
  };

  const confirmDelete = async () => {
    if (!pendingDeleteTask || isDeleting) {
      return;
    }

    const targetId = pendingDeleteTask.id;
    setIsDeleting(true);
    setError("");

    try {
      await deleteTask(targetId);
      setTasks((prev) => prev.filter((item) => item.id !== targetId));
      setPendingDeleteTask(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong!");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleTouchStart = (
    event: React.TouchEvent<HTMLDivElement>,
    taskId: number,
  ) => {
    const touch = event.touches[0];
    if (!touch) {
      return;
    }

    const baseOffset = openSwipeId === taskId ? -SWIPE_REVEAL_PX : 0;
    swipeRef.current = {
      taskId,
      startX: touch.clientX,
      startY: touch.clientY,
      offsetX: baseOffset,
      lockedAxis: null,
    };
  };

  const handleTouchMove = (
    event: React.TouchEvent<HTMLDivElement>,
    taskId: number,
  ) => {
    const state = swipeRef.current;
    if (!state || state.taskId !== taskId) {
      return;
    }

    const touch = event.touches[0];
    if (!touch) {
      return;
    }

    const dx = touch.clientX - state.startX;
    const dy = touch.clientY - state.startY;

    if (state.lockedAxis === null) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
        return;
      }
      state.lockedAxis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }

    if (state.lockedAxis !== "x") {
      return;
    }

    const baseOffset = openSwipeId === taskId ? -SWIPE_REVEAL_PX : 0;
    const nextOffset = Math.max(-220, Math.min(0, baseOffset + dx));
    state.offsetX = nextOffset;
    setDragOffset({ id: taskId, x: nextOffset });
  };

  const handleTouchEnd = (targetTask: Task) => {
    const state = swipeRef.current;
    swipeRef.current = null;

    if (!state || state.taskId !== targetTask.id || state.lockedAxis !== "x") {
      setDragOffset(null);
      return;
    }

    const distance = Math.abs(state.offsetX);
    setDragOffset(null);

    if (distance >= SWIPE_DIRECT_DELETE_PX) {
      requestDelete(targetTask);
      return;
    }

    if (distance >= SWIPE_AUTO_OPEN_PX) {
      setOpenSwipeId(targetTask.id);
    } else {
      setOpenSwipeId(null);
    }
  };

  const completedTasks = tasks.filter((item) => item.isCompleted);
  const incompleteTasks = tasks.filter((item) => !item.isCompleted);
  const visibleTasks =
    activeTab === "completed" ? completedTasks : incompleteTasks;

  return (
    <main className="todo-shell" onClick={() => setOpenSwipeId(null)}>
      <header className="todo-header">
        <div>
          <h1 className="todo-title">Tasks</h1>
          <p className="todo-subtitle">
            {tasks.length === 0
              ? "Nothing queued yet"
              : `${completedTasks.length} of ${tasks.length} completed`}
          </p>
        </div>
      </header>

      <div className="task-tabs" role="tablist" aria-label="Task status tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "incomplete"}
          className={`task-tab ${activeTab === "incomplete" ? "is-active" : ""}`}
          onClick={() => {
            setOpenSwipeId(null);
            setActiveTab("incomplete");
          }}
        >
          <span>Incomplete</span>
          <span className="task-tab-count">{incompleteTasks.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "completed"}
          className={`task-tab ${activeTab === "completed" ? "is-active" : ""}`}
          onClick={() => {
            setOpenSwipeId(null);
            setActiveTab("completed");
          }}
        >
          <span>Completed</span>
          <span className="task-tab-count">{completedTasks.length}</span>
        </button>
      </div>

      {error && (
        <p className="todo-alert" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="todo-status">Loading...</p>
      ) : visibleTasks.length === 0 ? (
        <div className="empty-state">
          <p>
            {activeTab === "completed"
              ? "No Completed Tasks"
              : "No Incomplete Tasks"}
          </p>
          <span>
            {activeTab === "completed"
              ? "Mark a task as Done to see it here."
              : "All caught up—or add a new task below."}
          </span>
        </div>
      ) : (
        <ul className="task-list" aria-label={`${activeTab} tasks`}>
          {visibleTasks.map((item) => {
            const isDragging = dragOffset?.id === item.id;
            const currentOffset = isDragging
              ? dragOffset.x
              : openSwipeId === item.id
                ? -SWIPE_REVEAL_PX
                : 0;

            return (
              <li key={item.id} className="swipe-row">
                <div className="swipe-underlay" aria-hidden="true">
                  <button
                    type="button"
                    className="swipe-delete-btn"
                    onClick={(event) => {
                      event.stopPropagation();
                      requestDelete(item);
                    }}
                  >
                    Delete
                  </button>
                </div>

                <div
                  className={`task-card swipe-surface ${
                    item.isCompleted ? "is-completed" : ""
                  } ${isDragging ? "is-dragging" : ""}`}
                  style={{ transform: `translate3d(${currentOffset}px, 0, 0)` }}
                  onTouchStart={(event) => handleTouchStart(event, item.id)}
                  onTouchMove={(event) => handleTouchMove(event, item.id)}
                  onTouchEnd={() => handleTouchEnd(item)}
                  onClick={(event) => event.stopPropagation()}
                >
                  <button
                    type="button"
                    className="task-toggle"
                    onClick={() => {
                      if (openSwipeId === item.id) {
                        setOpenSwipeId(null);
                        return;
                      }
                      void handleIsCompletedToggle(item);
                    }}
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
                      onClick={() => requestDelete(item)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <form
        className="add-task-dock"
        onSubmit={handleFormSubmit}
        onClick={(event) => event.stopPropagation()}
      >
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

      {pendingDeleteTask && (
        <div
          className="confirm-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-title"
          onClick={() => {
            if (!isDeleting) {
              setPendingDeleteTask(null);
            }
          }}
        >
          <div
            className="confirm-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="confirm-delete-title" className="confirm-title">
              Delete task?
            </h2>
            <p className="confirm-message">
              “{pendingDeleteTask.text}” will be removed permanently.
            </p>
            <div className="confirm-actions">
              <button
                type="button"
                className="confirm-btn cancel"
                disabled={isDeleting}
                onClick={() => setPendingDeleteTask(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="confirm-btn danger"
                disabled={isDeleting}
                onClick={() => void confirmDelete()}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default TodoApp;
