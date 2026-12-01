"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, Menu } from "lucide-react";
import { ModeToggle } from "./ThemeToggle";
import { Button } from "../ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";

const navItems = [
  { name: "Dashboard", href: "/admin/dashboard" },
  { name: "Projects", href: "/admin/projects" },
  { name: "Messages", href: "/admin/messages" },
  { name: "Activity", href: "/admin/recentTask" },
];

export default function AdminHeader({ onLogout }: { onLogout: () => void }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-[#d1d9e0] bg-[#f6f8fa]/95 px-4 backdrop-blur dark:border-[#30363d] dark:bg-[#0d1117]/95 sm:px-6">
      <div className="flex items-center">
        <div className="leading-tight">
          <Link href="/admin/dashboard" className="text-sm font-semibold text-[#1f2328] hover:text-[#0969da] dark:text-[#e6edf3] dark:hover:text-[#58a6ff]">Portfolio Admin</Link>
          <p className="text-xs text-[#656d76] dark:text-[#8b949e]">Manage your portfolio</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="hidden text-sm text-[#656d76] dark:text-[#8b949e] sm:block">Signed in as <strong className="font-medium text-[#1f2328] dark:text-[#e6edf3]">Admin</strong></span>
        <ModeToggle />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" className="lg:hidden" aria-label="Open admin navigation"><Menu className="size-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            {navItems.map((item) => (
              <DropdownMenuItem key={item.href} asChild>
                <Link href={item.href} className={pathname === item.href ? "font-semibold text-[#0969da] dark:text-[#58a6ff]" : ""}>{item.name}</Link>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild><Link href="/" target="_blank">View public site <ExternalLink className="ml-auto size-3.5" /></Link></DropdownMenuItem>
            <DropdownMenuItem onClick={onLogout} className="text-[#cf222e] focus:text-[#cf222e] dark:text-[#f85149]">Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
