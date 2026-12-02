"use client";

import { useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, MailOpen, Search, Send, UserRound } from "lucide-react";
import { toast } from "sonner";
import AdminContainer from "@/components/common/AdminContainer";
import { DataContext } from "@/context/DataContext";
import api from "@/lib/api";
import { isAxiosError } from "axios";

type Message = {
  id?: number;
  fname: string;
  lname: string;
  email: string;
  message: string;
  created_at?: string;
};
const EMPTY_MESSAGES: Message[] = [];

const formatDate = (value?: string) => {
  if (!value) return "Date not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date not available" : date.toLocaleString();
};

export default function MessagesPage() {
  const context = useContext(DataContext);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);

  useEffect(() => {
    const verifyAdmin = async () => {
      try {
        const response = await api.get("/api/verify-admin");
        if (response.data.authorized !== true) {
          toast.error(response.data.message);
          router.push("/admin");
        }
      } catch (error: unknown) {
        toast.error(isAxiosError<{ message?: string }>(error) ? error.response?.data?.message || "Unauthorized" : "Unauthorized");
        router.push("/admin");
      }
    };
    verifyAdmin();
  }, [router]);

  const messages = context?.messages ?? EMPTY_MESSAGES;
  const filteredMessages = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return messages;
    return messages.filter((message) =>
      `${message.fname} ${message.lname} ${message.email} ${message.message}`.toLowerCase().includes(normalized),
    );
  }, [messages, query]);
  const selected = filteredMessages.find((message) => message.id === selectedMessage?.id) || filteredMessages[0];

  if (!context) return null;

  return (
    <AdminContainer>
      <div className="mb-6 border-b border-[#d1d9e0] pb-6 dark:border-[#30363d]">
        <div className="flex items-center gap-2"><Mail className="size-5 text-[#656d76] dark:text-[#8b949e]" /><h1 className="text-2xl font-semibold tracking-tight">Messages</h1></div>
        <p className="mt-1 text-sm text-[#656d76] dark:text-[#8b949e]">Messages sent through the contact form on your portfolio.</p>
        <p className="mt-3 text-xs text-[#656d76] dark:text-[#8b949e]">{messages.length} total {messages.length === 1 ? "message" : "messages"}</p>
      </div>

      <div className="grid min-h-[560px] overflow-hidden rounded-lg border border-[#d1d9e0] bg-white dark:border-[#30363d] dark:bg-[#161b22] lg:grid-cols-[minmax(280px,360px)_1fr]">
        <section className="flex min-h-0 flex-col border-b border-[#d1d9e0] dark:border-[#30363d] lg:border-b-0 lg:border-r" aria-label="Message inbox">
          <div className="border-b border-[#d1d9e0] p-3 dark:border-[#30363d]">
            <label className="relative block">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#656d76] dark:text-[#8b949e]" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search messages" className="h-9 w-full rounded-md border border-[#d1d9e0] bg-[#f6f8fa] pl-9 pr-3 text-sm outline-none focus:border-[#0969da] focus:ring-2 focus:ring-[#0969da]/20 dark:border-[#30363d] dark:bg-[#0d1117] dark:focus:border-[#1f6feb]" />
            </label>
          </div>
          <div className="max-h-[420px] overflow-y-auto lg:max-h-[640px]">
            {filteredMessages.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <MailOpen className="mx-auto size-8 text-[#8c959f] dark:text-[#6e7681]" />
                <p className="mt-3 text-sm font-medium">{query ? "No matching messages" : "Your inbox is empty"}</p>
                <p className="mt-1 text-xs text-[#656d76] dark:text-[#8b949e]">{query ? "Try a different search term." : "Contact form messages will show up here."}</p>
              </div>
            ) : filteredMessages.map((message, index) => {
              const isSelected = selected?.id ? selected.id === message.id : selected === message;
              return (
                <button type="button" key={message.id || `${message.email}-${message.created_at || index}`} onClick={() => setSelectedMessage(message)} className={`block w-full border-b border-[#d1d9e0] px-4 py-4 text-left transition-colors last:border-b-0 dark:border-[#30363d] ${isSelected ? "bg-[#ddf4ff] dark:bg-[#121d2f]" : "hover:bg-[#f6f8fa] dark:hover:bg-[#0d1117]"}`}>
                  <div className="flex items-start justify-between gap-2">
                    <span className={`truncate text-sm font-semibold ${isSelected ? "text-[#0969da] dark:text-[#58a6ff]" : "text-[#1f2328] dark:text-[#e6edf3]"}`}>{message.fname} {message.lname}</span>
                    <span className="shrink-0 text-[11px] text-[#656d76] dark:text-[#8b949e]">{message.created_at ? new Date(message.created_at).toLocaleDateString() : ""}</span>
                  </div>
                  <p className="mt-1 truncate text-xs text-[#656d76] dark:text-[#8b949e]">{message.email}</p>
                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#656d76] dark:text-[#8b949e]">{message.message}</p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="min-w-0 p-5 sm:p-7" aria-label="Selected message">
          {selected ? (
            <>
              <div className="flex flex-col justify-between gap-4 border-b border-[#d1d9e0] pb-5 dark:border-[#30363d] sm:flex-row sm:items-start">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#eff2f5] text-[#656d76] dark:bg-[#21262d] dark:text-[#8b949e]"><UserRound className="size-5" /></span>
                  <div className="min-w-0"><h2 className="truncate text-lg font-semibold">{selected.fname} {selected.lname}</h2><a href={`mailto:${selected.email}`} className="break-all text-sm text-[#0969da] hover:underline dark:text-[#58a6ff]">{selected.email}</a></div>
                </div>
                <a href={`mailto:${selected.email}`} className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-md bg-[#1f883d] px-3 text-sm font-medium text-white hover:bg-[#1a7f37]"><Send className="size-4" />Reply</a>
              </div>
              <p className="mt-5 text-xs text-[#656d76] dark:text-[#8b949e]">Received {formatDate(selected.created_at)}</p>
              <div className="mt-5 whitespace-pre-wrap break-words text-sm leading-7 text-[#1f2328] dark:text-[#e6edf3]">{selected.message}</div>
            </>
          ) : (
            <div className="flex h-full min-h-56 flex-col items-center justify-center text-center">
              <MailOpen className="size-9 text-[#8c959f] dark:text-[#6e7681]" />
              <h2 className="mt-3 text-sm font-semibold">Select a message</h2>
              <p className="mt-1 max-w-xs text-sm text-[#656d76] dark:text-[#8b949e]">Choose a message from the inbox to read it here.</p>
            </div>
          )}
        </section>
      </div>
    </AdminContainer>
  );
}
