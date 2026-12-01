"use client";

import { useContext, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, ArrowRight, FolderKanban, MessageSquare, Plus, SquareArrowOutUpRight } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import RecentTaskHolder from "@/components/common/RecentTaskHolder";
import AdminContainer from "@/components/common/AdminContainer";
import { DataContext } from "@/context/DataContext";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const router = useRouter();
  const context = useContext(DataContext);

  useEffect(() => {
    const verifyAdmin = async () => {
      try {
        const response = await api.get("/api/verify-admin");
        if (response.data.authorized !== true) {
          toast.error(response.data.message);
          router.push("/admin");
        }
      } catch {
        toast.error("Unauthorized");
        router.push("/admin");
      }
    };
    verifyAdmin();
  }, [router]);

  if (!context) return null;
  const stats = [
    { name: "Projects", value: context.projects.length, href: "/admin/projects", icon: FolderKanban, color: "bg-[#ddf4ff] text-[#0969da] dark:bg-[#121d2f] dark:text-[#58a6ff]" },
    { name: "Messages", value: context.messages.length, href: "/admin/messages", icon: MessageSquare, color: "bg-[#dafbe1] text-[#1a7f37] dark:bg-[#0f2419] dark:text-[#3fb950]" },
    { name: "Activity events", value: context.recentTasks.length, href: "/admin/recentTask", icon: Activity, color: "bg-[#fbefff] text-[#8250df] dark:bg-[#21162f] dark:text-[#bc8cff]" },
  ];

  return (
    <AdminContainer>
      <div className="mb-7 flex flex-col gap-4 border-b border-[#d1d9e0] pb-6 dark:border-[#30363d] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-[#656d76] dark:text-[#8b949e]">A quick overview of your portfolio workspace.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline"><Link href="/" target="_blank"><SquareArrowOutUpRight className="size-4" />View portfolio</Link></Button>
          <Button asChild className="bg-[#1f883d] text-white hover:bg-[#1a7f37]"><Link href="/admin/projects"><Plus className="size-4" />Manage projects</Link></Button>
        </div>
      </div>

      <section aria-label="Portfolio statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.name} href={stat.href} className="group rounded-lg border border-[#d1d9e0] bg-white p-5 transition-shadow hover:shadow-md dark:border-[#30363d] dark:bg-[#161b22]">
              <div className="flex items-start justify-between">
                <span className={`flex size-10 items-center justify-center rounded-md ${stat.color}`}><Icon className="size-5" /></span>
                <ArrowRight className="size-4 text-[#8c959f] transition-transform group-hover:translate-x-1 dark:text-[#6e7681]" />
              </div>
              <p className="mt-5 text-3xl font-semibold tracking-tight">{context.loading ? "—" : stat.value}</p>
              <p className="mt-1 text-sm text-[#656d76] dark:text-[#8b949e]">{stat.name}</p>
            </Link>
          );
        })}
      </section>

      <div className="mt-8">
        <RecentTaskHolder limit={true} />
      </div>
    </AdminContainer>
  );
}
