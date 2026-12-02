"use client";

import { createContext, useEffect, useState } from "react";
import api from "@/lib/api";

interface Project {
  id: number;
  title: string;
  description: string;
  web_link?: string | null;
  techstacks: (string | { name: string; category?: string | null; label?: string | null })[];
  image?: string;
  cover_image?: File;
}

interface Message {
  id?: number;
  fname: string;
  lname: string;
  email: string;
  message: string;
  created_at?: string;
}

interface ActivityLog {
  id?: number;
  action_type: string;
  description: string;
  created_at?: string;
}

interface DataContextType {
  projects: Project[];
  messages: Message[];
  recentTasks: ActivityLog[];
  loading: boolean;
  refreshData: () => void;
}

export const DataContext = createContext<DataContextType | undefined>(
  undefined,
);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [recentTasks, setRecentTasks] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchData = async () => {
    setLoading(true);

    try {
      // ALWAYS fetch public data
      const projectRes = await api.get("/api/projects");
      setProjects(projectRes.data.data);
    } catch (error) {
      console.error("Failed to fetch projects", error);
    }

    try {
      // ONLY fetch admin if logged in
      const isAdmin = localStorage.getItem("isAdminLoggedIn");

      if (isAdmin) {
        const messageRes = await api.get("/api/admin/messages");
        const recentTaskRes = await api.get("/api/admin/recent-tasks");
        const projectRes = await api.get("/api/admin/projects");

        setMessages(messageRes.data.data);
        setRecentTasks(recentTaskRes.data.data);
        setProjects(projectRes.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch admin data", error);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <DataContext.Provider
      value={{ projects, messages, recentTasks, loading, refreshData: fetchData }}
    >
      {children}
    </DataContext.Provider>
  );
}