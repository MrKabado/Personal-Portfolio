"use client";

import Link from "next/link";
import { Activity, ArrowRight, Clock3 } from "lucide-react";
import { useContext, useState } from "react";
import { DataContext } from "@/context/DataContext";
import { Button } from "@/components/ui/button";

type Props = { limit: boolean };
const PAGE_SIZE = 10;

export default function RecentTaskHolder({ limit }: Props) {
  const [page, setPage] = useState(1);
  const context = useContext(DataContext);
  if (!context) return null;

  const tasks = [...context.recentTasks].reverse();
  const pageCount = Math.max(1, Math.ceil(tasks.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleTasks = limit
    ? tasks.slice(0, 4)
    : tasks.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const firstItem = tasks.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const lastItem = Math.min(currentPage * PAGE_SIZE, tasks.length);

  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2"><Activity className="size-4 text-[#656d76] dark:text-[#8b949e]" /><h2 className="text-base font-semibold">Recent activity</h2></div>
          <p className="mt-1 text-sm text-[#656d76] dark:text-[#8b949e]">The latest changes in your portfolio.</p>
        </div>
        {limit && <Link href="/admin/recentTask" className="inline-flex items-center gap-1 text-sm font-medium text-[#0969da] hover:underline dark:text-[#58a6ff]">View all <ArrowRight className="size-3.5" /></Link>}
      </div>

      <div className={`overflow-y-auto rounded-lg border border-[#d1d9e0] bg-white dark:border-[#30363d] dark:bg-[#161b22] ${limit ? "overflow-hidden" : "h-[65vh] min-h-[280px] max-h-[700px]"}`}>
        {visibleTasks.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <Activity className="mx-auto size-8 text-[#8c959f] dark:text-[#6e7681]" />
            <p className="mt-3 text-sm font-medium">No activity yet</p>
            <p className="mt-1 text-sm text-[#656d76] dark:text-[#8b949e]">Actions you take in the dashboard will appear here.</p>
          </div>
        ) : visibleTasks.map((task, index) => (
          <div key={task.id || `${task.action_type}-${task.created_at}-${index}`} className="flex items-start gap-3 border-b border-[#d1d9e0] px-4 py-4 last:border-b-0 dark:border-[#30363d]">
            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-[#eff2f5] text-[#656d76] dark:bg-[#21262d] dark:text-[#8b949e]"><Activity className="size-4" /></span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-[#1f2328] dark:text-[#e6edf3]">{task.action_type || "Portfolio activity"}</p>
              <p className="mt-1 text-sm leading-5 text-[#656d76] dark:text-[#8b949e]">{task.description}</p>
            </div>
            <p className="flex shrink-0 items-center gap-1 text-xs text-[#656d76] dark:text-[#8b949e]"><Clock3 className="size-3.5" />{task.created_at ? new Date(task.created_at).toLocaleDateString() : "Recently"}</p>
          </div>
        ))}
      </div>

      {!limit && tasks.length > 0 && (
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#656d76] dark:text-[#8b949e]" aria-live="polite">
            Showing {firstItem}–{lastItem} of {tasks.length} activities
          </p>
          <nav aria-label="Activity log pages" className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
            >
              Previous
            </Button>
            <span className="min-w-20 text-center text-sm text-[#656d76] dark:text-[#8b949e]">
              Page {currentPage} of {pageCount}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={currentPage === pageCount}
              onClick={() => setPage(currentPage + 1)}
            >
              Next
            </Button>
          </nav>
        </div>
      )}
    </section>
  );
}
