"use client";
import AdminHeader from "@/components/common/AdminHeader";
import AdminSidebar from "@/components/common/AdminSidebar";
import { usePathname } from "next/navigation";
import api from "@/lib/api";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useContext } from "react";
import { DataContext } from "@/context/DataContext";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/admin";
  const router = useRouter();
  const context = useContext(DataContext);

  const logoutBtnSideBar = async () => {
    try {
      const response = await api.post('/api/admin/logout');

      if (response.data.success) {
        localStorage.removeItem("isAdminLoggedIn");
        await context?.refreshData();
        toast.success("Logout successfully");
        router.push('/');
      }

    } catch (error) {
      toast.error("Error in logouting admin");
      console.log(error);
      return;
    }
  }

  return (
    <>
      {!isLoginPage && <AdminHeader onLogout={logoutBtnSideBar} />}
      <div className={isLoginPage ? "" : "admin-shell flex min-h-[calc(100vh-4rem)]"}>
        {!isLoginPage && <AdminSidebar onLogout={logoutBtnSideBar} />}
        <main className={isLoginPage ? "w-full" : "min-w-0 flex-1"}>
          {children}
        </main>
      </div>
    </>
  );
}
