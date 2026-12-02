"use client";
import { useEffect } from "react";
import RecentTaskHolder from "@/components/common/RecentTaskHolder";
import AdminContainer from "@/components/common/AdminContainer";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function RecentTaskPage() {
  const router = useRouter();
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
  return (
    <AdminContainer>
      <div className="mb-6 border-b border-[#d1d9e0] pb-6 dark:border-[#30363d]">
        <h1 className="text-2xl font-semibold tracking-tight">Activity log</h1>
        <p className="mt-1 text-sm text-[#656d76] dark:text-[#8b949e]">A complete history of changes made in your portfolio workspace.</p>
      </div>
      <RecentTaskHolder limit={false} />
    </AdminContainer>
  );
}
