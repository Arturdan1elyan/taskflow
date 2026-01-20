import { Draggable } from "@hello-pangea/dnd";
import { motion } from "framer-motion";
import { Calendar, Trash2 } from "lucide-react";
import type { Task as TaskType, Priority } from "../types";

interface TaskProps {
  task: TaskType;
  index: number;
  columnId: string;
  onDeleteTask: (taskId: string, columnId: string) => void;
}

export const Task: React.FC<TaskProps> = ({ task, index, columnId, onDeleteTask }) => {
  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case "high":
        return "bg-rose-500/20 text-rose-400 border-rose-500/30";
      case "medium":
        return "bg-amber-500/20 text-amber-400 border-amber-500/30";
      case "low":
        return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(task.createdAt);

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          ref={provided.innerRef}
          className="mb-3"
        >
          <motion.div
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`group p-4 bg-gray-800/80 backdrop-blur-sm border border-gray-700/50 rounded-xl shadow-lg hover:border-gray-600 transition-all ${
              snapshot.isDragging
                ? "shadow-2xl ring-2 ring-blue-500/50 scale-[1.02]"
                : ""
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div
                className={`px-2 py-0.5 text-[10px] font-bold rounded-full border uppercase tracking-wider ${getPriorityColor(task.priority)}`}
              >
                {task.priority}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteTask(task.id, columnId);
                }}
                className="p-1 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all rounded"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-sm font-medium text-gray-200 mb-4 leading-relaxed line-clamp-2">
              {task.content}
            </p>

            <div className="flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>{formattedDate}</span>
              </div>
              <div className="w-6 h-6 rounded-full bg-gray-700 border border-gray-600 flex items-center justify-center overflow-hidden">
                <img
                  src={`https://picsum.photos/seed/${task.id}/24/24`}
                  alt="assignee"
                />
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </Draggable>
  );
};

