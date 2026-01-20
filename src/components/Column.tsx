import { useState } from "react";
import { Droppable, Draggable } from "@hello-pangea/dnd";
import { MoreHorizontal, Plus, X, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Column as ColumnType, Task as TaskType } from "../types";
import { Task } from "./Task";

interface ColumnProps {
  column: ColumnType;
  tasks: TaskType[];
  index: number;
  onAddTask: (columnId: string, content: string) => void;
  onDeleteColumn: (columnId: string) => void;
  onDeleteTask: (taskId: string, columnId: string) => void;
}

export const Column: React.FC<ColumnProps> = ({
  column,
  tasks,
  index,
  onAddTask,
  onDeleteColumn,
  onDeleteTask,
}) => {
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskText, setNewTaskText] = useState("");
  const [showOptions, setShowOptions] = useState(false);

  const handleAddTask = () => {
    if (newTaskText.trim()) {
      onAddTask(column.id, newTaskText);
      setNewTaskText("");
      setIsAddingTask(false);
    }
  };

  return (
    <Draggable draggableId={column.id} index={index}>
      {(provided, snapshot) => (
        <div
          {...provided.draggableProps}
          ref={provided.innerRef}
          className={`flex-shrink-0 w-80 flex flex-col max-h-full transition-opacity ${
            snapshot.isDragging ? "opacity-80" : "opacity-100"
          }`}
        >
          <div
            {...provided.dragHandleProps}
            className="group flex items-center justify-between px-3 py-3 bg-[#25282c] rounded-t-xl border-x border-t border-gray-800"
          >
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-gray-200">{column.title}</h3>
              <span className="bg-gray-800 text-gray-400 text-[10px] px-2 py-0.5 rounded-full font-bold">
                {tasks.length}
              </span>
            </div>
            <div className="relative">
              <button
                onClick={() => setShowOptions(!showOptions)}
                className="p-1.5 text-gray-500 hover:text-white hover:bg-gray-800 rounded-md transition-all"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
              {showOptions && (
                <div className="absolute right-0 mt-2 w-48 bg-gray-800 border border-gray-700 rounded-lg shadow-2xl z-50 overflow-hidden">
                  <button
                    onClick={() => {
                      onDeleteColumn(column.id);
                      setShowOptions(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors text-left"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete List
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#1e2125] border-x border-gray-800 flex flex-col flex-1 overflow-hidden">
            <Droppable droppableId={column.id} type="task">
              {(provided, snapshot) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  className={`flex-1 p-3 overflow-y-auto custom-scrollbar min-h-[100px] transition-colors duration-200 ${
                    snapshot.isDraggingOver ? "bg-gray-800/20" : ""
                  }`}
                >
                  <AnimatePresence initial={false}>
                    {tasks.map((task, index) => (
                      <Task
                        key={task.id}
                        task={task}
                        index={index}
                        columnId={column.id}
                        onDeleteTask={onDeleteTask}
                      />
                    ))}
                  </AnimatePresence>
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>

          <div className="p-3 bg-[#1e2125] rounded-b-xl border-x border-b border-gray-800">
            {!isAddingTask ? (
              <button
                onClick={() => setIsAddingTask(true)}
                className="w-full flex items-center gap-2 p-2 hover:bg-gray-800 text-gray-400 hover:text-white rounded-lg transition-all group"
              >
                <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
                <span className="text-sm font-medium">Add a card</span>
              </button>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-2"
              >
                <textarea
                  autoFocus
                  placeholder="Enter a title for this card..."
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-sm focus:border-blue-500 outline-none resize-none transition-all shadow-inner"
                  rows={3}
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleAddTask();
                    }
                  }}
                />
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleAddTask}
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-xs font-bold rounded-md text-white transition-all shadow-md"
                  >
                    Add Card
                  </button>
                  <button
                    onClick={() => setIsAddingTask(false)}
                    className="p-1.5 hover:bg-gray-800 text-gray-400 hover:text-white rounded-md transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
};
