"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Activity, FolderKanban, LayoutDashboard, LogOut, MessageSquare, Settings2 } from "lucide-react";

const items = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Projects", href: "/admin/projects", icon: FolderKanban },
  { name: "Messages", href: "/admin/messages", icon: MessageSquare },
  { name: "Activity log", href: "/admin/recentTask", icon: Activity },
];

export default function AdminSidebar({ onLogout }: { onLogout: () => void }) {
  const pathname = usePathname();

  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-60 shrink-0 flex-col border-r border-[#d1d9e0] bg-white px-3 py-5 dark:border-[#30363d] dark:bg-[#0d1117] lg:flex">
      <div className="px-3 pb-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#656d76] dark:text-[#8b949e]">Workspace</p>
        <div className="mt-3 flex items-center gap-3 rounded-md border border-[#d1d9e0] p-3 dark:border-[#30363d]">
          <div className="flex size-8 items-center justify-center rounded-md bg-[#ddf4ff] text-[#0969da] dark:bg-[#121d2f] dark:text-[#58a6ff]"><Settings2 className="size-4" /></div>
          <div className="min-w-0"><p className="truncate text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">Personal Portfolio</p><p className="text-xs text-[#656d76] dark:text-[#8b949e]">Administrator</p></div>
        </div>
      </div>

      <nav aria-label="Admin navigation" className="space-y-1">
        {items.map(({ name, href, icon: Icon }) => {
          const active = pathname === href || (href === "/admin/projects" && pathname.startsWith("/admin/projects/"));
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`group flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${active ? "bg-[#ddf4ff] font-semibold text-[#0969da] dark:bg-[#121d2f] dark:text-[#58a6ff]" : "text-[#1f2328] hover:bg-[#eff2f5] dark:text-[#e6edf3] dark:hover:bg-[#161b22]"}`}>
              <Icon className={`size-4 ${active ? "" : "text-[#656d76] group-hover:text-[#1f2328] dark:text-[#8b949e] dark:group-hover:text-[#e6edf3]"}`} />
              {name}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-[#d1d9e0] pt-4 dark:border-[#30363d]">
        <button type="button" onClick={onLogout} className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-[#656d76] hover:bg-[#fff1f0] hover:text-[#cf222e] dark:text-[#8b949e] dark:hover:bg-[#2d1215] dark:hover:text-[#f85149]">
          <LogOut className="size-4" />Sign out
        </button>
      </div>
    </aside>
  );
}
