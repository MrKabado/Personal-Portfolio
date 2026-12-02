"use client";

import { useContext, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { UserRound, KeyRound, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DataContext } from "@/context/DataContext";
import { isAxiosError } from "axios";

export default function AdminLoginPage() {
  const router = useRouter();
  const context = useContext(DataContext);
  const [secretKey, setSecretKey] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get("/api/verify-admin")
      .then((response) => {
        if (response.data.authorized) router.replace("/admin/dashboard");
      })
      .catch(() => undefined);
  }, [router]);

  const verifySecretKey = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!secretKey.trim()) {
      toast.error("Enter your access key to continue.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post("/api/admin/login", { secretKey });
      if (response.data.success) {
        localStorage.setItem("isAdminLoggedIn", "true");
        await context?.refreshData();
        toast.success(response.data.message);
        router.push("/admin/dashboard");
      }
    } catch (error: unknown) {
      toast.error(isAxiosError<{ message?: string }>(error) ? error.response?.data?.message || "Unable to sign in." : "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="admin-shell flex min-h-screen items-center justify-center px-4 py-10">
      <form onSubmit={verifySecretKey} className="w-full max-w-[360px]">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 flex size-14 items-center justify-center rounded-full border border-[#1a7f37]/20 bg-[#dafbe1] text-[#1a7f37] dark:border-[#3fb950]/30 dark:bg-[#0f2419] dark:text-[#3fb950]"><UserRound className="size-7" /></div>
          <p className="text-sm font-medium text-[#656d76] dark:text-[#8b949e]">Jerson Jay Bonghanoy</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Portfolio Admin</h1>
          <p className="mt-2 text-sm text-[#656d76] dark:text-[#8b949e]">Sign in with your administrator access key.</p>
        </div>
        <div className="rounded-md border border-[#d1d9e0] bg-white p-4 dark:border-[#30363d] dark:bg-[#161b22]">
          <label htmlFor="secretKey" className="mb-2 block text-sm font-medium">Access key</label>
          <div className="relative">
            <KeyRound className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#656d76] dark:text-[#8b949e]" />
            <Input autoFocus id="secretKey" type="password" autoComplete="current-password" value={secretKey} onChange={(event) => setSecretKey(event.target.value)} className="pl-9" />
          </div>
          <Button type="submit" disabled={submitting} className="mt-4 w-full bg-[#1f883d] text-white hover:bg-[#1a7f37]">
            {submitting && <LoaderCircle className="size-4 animate-spin" />}
            {submitting ? "Signing in..." : "Sign in"}
          </Button>
        </div>
        <p className="mt-5 text-center text-xs text-[#656d76] dark:text-[#8b949e]">Protected area · Authorized administrators only</p>
      </form>
    </main>
  );
}
