"use client";

import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, FolderKanban } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { DataContext } from "@/context/DataContext";
import AdminContainer from "@/components/common/AdminContainer";
import ProjectHolder from "@/components/common/ProjectHolder";
import InserProjectModal, { type ProjectFormData } from "@/components/common/InsertProjectModal";
import type { PublicProject } from "@/components/common/ProjectCard";

export default function ProjectsPage() {
  const [editProject, setEditProject] = useState<ProjectFormData | undefined>();
  const [dialogOpen, setDialogOpen] = useState(false);
  const closeHandler = useRef<(() => Promise<boolean>) | null>(null);
  const context = useContext(DataContext);
  const router = useRouter();
  const registerCloseHandler = useCallback((handler: (() => Promise<boolean>) | null) => {
    closeHandler.current = handler;
  }, []);

  const handleDialogOpenChange = (open: boolean) => {
    if (open) {
      setDialogOpen(true);
      return;
    }

    const saveBeforeClose = closeHandler.current;
    if (!saveBeforeClose) {
      setDialogOpen(false);
      return;
    }
    void saveBeforeClose().then((canClose) => {
      if (canClose) {
        setDialogOpen(false);
        setEditProject(undefined);
      }
    });
  };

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
    <AdminContainer className="flex flex-col">
      <Dialog open={dialogOpen} onOpenChange={handleDialogOpenChange}>
        <div className="mb-7 flex flex-col gap-4 border-b border-[#d1d9e0] pb-6 dark:border-[#30363d] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2"><FolderKanban className="size-5 text-[#656d76] dark:text-[#8b949e]" /><h1 className="text-2xl font-semibold tracking-tight">Projects</h1></div>
            <p className="mt-1 text-sm text-[#656d76] dark:text-[#8b949e]">Create, edit, and publish projects in your portfolio.</p>
            <p className="mt-2 text-xs text-[#656d76] dark:text-[#8b949e]">{context?.projects.length || 0} projects</p>
          </div>
          <DialogTrigger onClick={() => setEditProject(undefined)} className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-[#1f883d] px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#1a7f37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7f37] focus-visible:ring-offset-2">
            <Plus className="size-4" />New project
          </DialogTrigger>
        </div>

        <DialogContent className="max-h-[95dvh] w-[calc(100vw-2rem)] min-w-0 max-w-3xl gap-0 overflow-x-hidden overflow-y-hidden border-[#d1d9e0] bg-white p-0 dark:border-[#30363d] dark:bg-[#0d1117]">
          <InserProjectModal
            project={editProject}
            onRegisterCloseHandler={registerCloseHandler}
            onSaved={() => {
              setDialogOpen(false);
              setEditProject(undefined);
              void context?.refreshData();
            }}
            onCancel={() => {
              closeHandler.current = null;
              setDialogOpen(false);
              setEditProject(undefined);
            }}
          />
        </DialogContent>
      </Dialog>

      <ProjectHolder
        limit={false}
        isAdmin={true}
        isHome={false}
        onEdit={(project: PublicProject) => {
          setEditProject({
            id: project.id,
            name: project.name || project.title || "",
            subtitle: project.subtitle || "",
            short_description: project.short_description || project.description || "",
            overview: project.overview || "",
            features: project.features || [],
            tech_stack: (project.techstacks || []).map((technology) => typeof technology === "string" ? technology : technology.name),
            project_type: project.project_type || "Personal Project",
            deployment: project.deployment || "Unavailable",
            live_url: project.live_url || project.web_link || "",
            year: project.year ? String(project.year) : "",
            status: project.status || "Completed",
            is_responsive: Boolean(project.is_responsive),
            is_published: project.is_published !== false,
            links: project.links || [],
            thumbnail: project.image,
            screenshots: project.screenshots || [],
          });
          setDialogOpen(true);
        }}
        onDelete={async (project: PublicProject) => {
          try {
            await api.delete(`/api/admin/projects/${project.id}`);
            toast.success("Project deleted successfully.");
            await context?.refreshData();
            return true;
          } catch {
            toast.error("Failed to delete project.");
            return false;
          }
        }}
      />
    </AdminContainer>
  );
}
