"use client";

import { useState } from "react";
import Header from "@/components/Header";
import StreakPanel from "@/components/StreakPanel";
import TaskList from "@/components/TaskList";
import EditTasksPanel from "@/components/EditTasksPanel";
import HistoryGrid from "@/components/HistoryGrid";
import AIAssistantSidebar from "@/components/AIAssistantSidebar";
import { useTaskStore } from "@/lib/useTaskStore";

export default function Home() {
  const store = useTaskStore();
  const [editMode, setEditMode] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  if (!store.hydrated) {
    return (
      <div className="flex min-h-screen flex-1 items-center justify-center bg-[#0a0a0f] text-white/40">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-1">
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 sm:px-8">
        <Header
          today={store.today}
          editMode={editMode}
          aiOpen={aiOpen}
          onToggleEdit={() => setEditMode((v) => !v)}
          onToggleAI={() => setAiOpen((v) => !v)}
          onResetToday={store.resetToday}
        />

        <StreakPanel streak={store.streakInfo} />

        {editMode && (
          <EditTasksPanel
            tasks={store.tasks}
            onAdd={store.addTask}
            onRename={store.renameTask}
            onDelete={store.deleteTask}
            onReorder={store.reorderTasks}
            onClose={() => setEditMode(false)}
          />
        )}

        <section>
          <h2 className="mb-3 text-xs font-medium uppercase tracking-wider text-white/40">
            Today&apos;s Tasks
          </h2>
          <TaskList
            tasks={store.tasks}
            completedTaskIds={store.todayLog.completedTaskIds}
            onToggle={store.toggleTask}
          />
        </section>

        <HistoryGrid days={store.recentHistory} />
      </main>

      {aiOpen && (
        <AIAssistantSidebar
          tasks={store.tasks}
          history={store.recentHistory}
          currentStreak={store.streakInfo.currentStreak}
          bestStreak={store.streakInfo.bestStreak}
          onClose={() => setAiOpen(false)}
        />
      )}
    </div>
  );
}
