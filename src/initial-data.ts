import type { BoardData } from "./types";

export const initialData: BoardData = {
  tasks: {
    "task-1": {
      id: "task-1",
      content: "some content-1",
      priority: "high",
      createdAt: Date.now(),
    },
    "task-2": {
      id: "task-2",
      content: "some content-2",
      priority: "medium",
      createdAt: Date.now(),
    },
    "task-3": {
      id: "task-3",
      content: "some content-3",
      priority: "low",
      createdAt: Date.now(),
    },
    "task-4": {
      id: "task-4",
      content: "some content-4",
      priority: "medium",
      createdAt: Date.now(),
    },
  },
  columns: {
    "column-1": {
      id: "column-1",
      title: "To Do",
      taskIds: ["task-1", "task-2"],
    },
    "column-2": {
      id: "column-2",
      title: "In Progress",
      taskIds: ["task-3"],
    },
    "column-3": {
      id: "column-3",
      title: "Done",
      taskIds: ["task-4"],
    },
  },
  columnOrder: ["column-1", "column-2", "column-3"],
};
