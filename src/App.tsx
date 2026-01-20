import { useState, useEffect, useCallback } from "react";
import { DragDropContext, Droppable, type DropResult } from "@hello-pangea/dnd";
import { Plus, Layout, Settings, Bell, Search, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type {
  BoardData,
  Column as ColumnType,
  Task as TaskType,
} from "./types";
import { initialData } from "./initial-data";
import { Column } from "./components/Column";

const App = () => {
  const [data, setData] = useState<BoardData>(() => {
    const saved = localStorage.getItem("zenboard-data");
    return saved ? JSON.parse(saved) : initialData;
  });

  const [isAddingList, setIsAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState("");

  useEffect(() => {
    localStorage.setItem("zenboard-data", JSON.stringify(data));
  }, [data]);

  const onDragEnd = useCallback(
    (result: DropResult) => {
      const { destination, source, draggableId, type } = result;

      if (!destination) return;

      if (
        destination.droppableId === source.droppableId &&
        destination.index === source.index
      ) {
        return;
      }

      if (type === "column") {
        const newColumnOrder = Array.from(data.columnOrder);
        newColumnOrder.splice(source.index, 1);
        newColumnOrder.splice(destination.index, 0, draggableId);

        setData((prev) => ({ ...prev, columnOrder: newColumnOrder }));
        return;
      }

      const start = data.columns[source.droppableId];
      const finish = data.columns[destination.droppableId];

      if (start === finish) {
        const newTaskIds = Array.from(start.taskIds);
        newTaskIds.splice(source.index, 1);
        newTaskIds.splice(destination.index, 0, draggableId);

        const newColumn = {
          ...start,
          taskIds: newTaskIds,
        };

        setData((prev) => ({
          ...prev,
          columns: {
            ...prev.columns,
            [newColumn.id]: newColumn,
          },
        }));
        return;
      }
      const startTaskIds = Array.from(start.taskIds);
      startTaskIds.splice(source.index, 1);
      const newStart = {
        ...start,
        taskIds: startTaskIds,
      };

      const finishTaskIds = Array.from(finish.taskIds);
      finishTaskIds.splice(destination.index, 0, draggableId);
      const newFinish = {
        ...finish,
        taskIds: finishTaskIds,
      };

      setData((prev) => ({
        ...prev,
        columns: {
          ...prev.columns,
          [newStart.id]: newStart,
          [newFinish.id]: newFinish,
        },
      }));
    },
    [data],
  );

  const addTask = (columnId: string, content: string) => {
    const taskId = `task-${Date.now()}`;
    const newTask: TaskType = {
      id: taskId,
      content,
      priority: "medium",
      createdAt: Date.now(),
    };

    setData((prev) => ({
      ...prev,
      tasks: {
        ...prev.tasks,
        [taskId]: newTask,
      },
      columns: {
        ...prev.columns,
        [columnId]: {
          ...prev.columns[columnId],
          taskIds: [...prev.columns[columnId].taskIds, taskId],
        },
      },
    }));
  };

  const deleteColumn = (columnId: string) => {
    setData((prev) => {
      const { [columnId]: removed, ...remainingColumns } = prev.columns;
      return {
        ...prev,
        columns: remainingColumns,
        columnOrder: prev.columnOrder.filter((id) => id !== columnId),
      };
    });
  };

  const addColumn = () => {
    if (!newListTitle.trim()) return;
    const columnId = `column-${Date.now()}`;
    const newColumn: ColumnType = {
      id: columnId,
      title: newListTitle,
      taskIds: [],
    };

    setData((prev) => ({
      ...prev,
      columns: {
        ...prev.columns,
        [columnId]: newColumn,
      },
      columnOrder: [...prev.columnOrder, columnId],
    }));
    setNewListTitle("");
    setIsAddingList(false);
  };

  const deleteTask = (taskId: string, columnId: string) => {
    setData((prev) => {
      const { [taskId]: removed, ...remainingTasks } = prev.tasks;
      return {
        ...prev,
        tasks: remainingTasks,
        columns: {
          ...prev.columns,
          [columnId]: {
            ...prev.columns[columnId],
            taskIds: prev.columns[columnId].taskIds.filter(
              (id) => id !== taskId,
            ),
          },
        },
      };
    });
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[#1a1c1e] text-white overflow-hidden">
      <header className="h-16 px-6 flex items-center justify-between border-b border-gray-800 bg-[#1e2023] z-20">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 font-bold text-xl text-blue-500">
            <Layout className="w-6 h-6" />
            <span>ZenBoard</span>
          </div>
          <nav className="hidden md:flex items-center gap-4 text-sm font-medium text-gray-400">
            <button className="hover:text-white transition-colors">
              Boards
            </button>
            <button className="hover:text-white transition-colors">
              Templates
            </button>
            <button className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-all flex items-center gap-1">
              Create
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-blue-500 transition-colors" />
            <input
              type="text"
              placeholder="Search..."
              className="pl-9 pr-4 py-1.5 bg-gray-800 border border-transparent focus:border-blue-500 focus:outline-none rounded-full text-sm w-40 md:w-64 transition-all"
            />
          </div>
          <button className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-full transition-all">
            <Bell className="w-5 h-5" />
          </button>
          <button className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-full transition-all">
            <Settings className="w-5 h-5" />
          </button>
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-xs font-bold ring-2 ring-gray-800">
            <User className="w-4 h-4" />
          </div>
        </div>
      </header>

      <div className="px-6 py-4 flex items-center justify-between bg-[#1a1c1e]">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold">Project</h2>
          <div className="flex items-center -space-x-2">
            <button className="w-8 h-8 rounded-full border-2 border-[#1a1c1e] bg-gray-800 flex items-center justify-center hover:bg-gray-700 transition-colors">
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-sm font-medium rounded-lg transition-all border border-gray-700">
            Share
          </button>
          <button className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-sm font-medium rounded-lg transition-all shadow-lg shadow-blue-500/20">
            Timeline
          </button>
        </div>
      </div>

      <main className="flex-1 overflow-x-auto overflow-y-hidden custom-scrollbar bg-[#1a1c1e]">
        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable
            droppableId="all-columns"
            direction="horizontal"
            type="column"
          >
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="flex p-6 h-full items-start gap-4 min-w-full inline-flex"
              >
                {data.columnOrder.map((columnId, index) => {
                  const column = data.columns[columnId];
                  const tasks = column.taskIds.map(
                    (taskId) => data.tasks[taskId],
                  );

                  return (
                    <Column
                      key={column.id}
                      column={column}
                      tasks={tasks}
                      index={index}
                      onAddTask={addTask}
                      onDeleteColumn={deleteColumn}
                      onDeleteTask={deleteTask}
                    />
                  );
                })}
                {provided.placeholder}

                <div className="w-80 flex-shrink-0">
                  <AnimatePresence mode="wait">
                    {!isAddingList ? (
                      <motion.button
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        onClick={() => setIsAddingList(true)}
                        className="w-full h-12 flex items-center gap-2 px-4 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-xl transition-all border border-dashed border-gray-700 group"
                      >
                        <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                        <span className="font-medium">Add another list</span>
                      </motion.button>
                    ) : (
                      <motion.div
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-gray-800 p-3 rounded-xl border border-gray-700 shadow-xl"
                      >
                        <input
                          autoFocus
                          type="text"
                          value={newListTitle}
                          onChange={(e) => setNewListTitle(e.target.value)}
                          placeholder="Enter list title..."
                          className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 mb-3 text-sm focus:border-blue-500 outline-none transition-all"
                          onKeyDown={(e) => e.key === "Enter" && addColumn()}
                        />
                        <div className="flex items-center gap-2">
                          <button
                            onClick={addColumn}
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-sm font-semibold rounded-lg text-white transition-all"
                          >
                            Add List
                          </button>
                          <button
                            onClick={() => setIsAddingList(false)}
                            className="px-4 py-2 hover:bg-gray-700 text-sm font-semibold rounded-lg text-gray-400 transition-all"
                          >
                            Cancel
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </main>
    </div>
  );
};

export default App;
