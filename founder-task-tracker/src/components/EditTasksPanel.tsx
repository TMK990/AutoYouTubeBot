"use client";

import { useState } from "react";
import { GripVertical, Pencil, Plus, Trash2, X, Check } from "lucide-react";
import { Task } from "@/lib/types";

export default function EditTasksPanel({
  tasks,
  onAdd,
  onRename,
  onDelete,
  onReorder,
  onClose,
}: {
  tasks: Task[];
  onAdd: (name: string) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
  onReorder: (orderedIds: string[]) => void;
  onClose: () => void;
}) {
  const [newTaskName, setNewTaskName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState("");
  const [dragId, setDragId] = useState<string | null>(null);

  const startEdit = (task: Task) => {
    setEditingId(task.id);
    setEditingValue(task.name);
  };

  const commitEdit = () => {
    if (editingId) onRename(editingId, editingValue);
    setEditingId(null);
  };

  const handleAdd = () => {
    if (!newTaskName.trim()) return;
    onAdd(newTaskName);
    setNewTaskName("");
  };

  const handleDrop = (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    const ids = tasks.map((t) => t.id);
    const from = ids.indexOf(dragId);
    const to = ids.indexOf(targetId);
    ids.splice(from, 1);
    ids.splice(to, 0, dragId);
    onReorder(ids);
    setDragId(null);
  };

  return (
    <div className="rounded-2xl border border-violet-500/20 bg-violet-500/[0.04] p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-violet-300">
          Edit Tasks
        </h2>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-white/40 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Close edit mode"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mb-4 flex gap-2">
        <input
          value={newTaskName}
          onChange={(e) => setNewTaskName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder="Add a new daily task..."
          className="flex-1 rounded-lg border border-white/10 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-violet-400/50"
        />
        <button
          onClick={handleAdd}
          className="flex items-center gap-1.5 rounded-lg bg-violet-500 px-3.5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-400"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </div>

      <ul className="flex flex-col gap-1.5">
        {tasks.map((task) => (
          <li
            key={task.id}
            draggable
            onDragStart={() => setDragId(task.id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(task.id)}
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/20 px-3 py-2.5"
          >
            <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-white/25" />
            {editingId === task.id ? (
              <input
                autoFocus
                value={editingValue}
                onChange={(e) => setEditingValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && commitEdit()}
                onBlur={commitEdit}
                className="flex-1 rounded-md border border-violet-400/40 bg-black/40 px-2 py-1 text-sm text-white outline-none"
              />
            ) : (
              <span className="flex-1 text-sm text-white/85">{task.name}</span>
            )}
            {editingId === task.id ? (
              <button
                onClick={commitEdit}
                className="rounded-md p-1.5 text-emerald-400 hover:bg-white/10"
                aria-label="Save"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                onClick={() => startEdit(task)}
                className="rounded-md p-1.5 text-white/40 hover:bg-white/10 hover:text-white"
                aria-label="Rename task"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              onClick={() => onDelete(task.id)}
              className="rounded-md p-1.5 text-white/40 hover:bg-red-500/15 hover:text-red-400"
              aria-label="Delete task"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </li>
        ))}
      </ul>
      {tasks.length === 0 && (
        <p className="py-4 text-center text-xs text-white/30">
          No tasks yet — add your first one above.
        </p>
      )}
    </div>
  );
}
