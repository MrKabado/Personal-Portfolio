"use client";

import Image from "next/image";
import { Check, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import { toast } from "sonner";

export type PublicProject = {
  id: number;
  title?: string;
  name?: string;
  description?: string;
  short_description?: string;
  subtitle?: string;
  overview?: string;
  project_type?: string;
  deployment?: string;
  live_url?: string;
  web_link?: string | null;
  year?: number | null;
  status?: string;
  is_responsive?: boolean;
  is_published?: boolean;
  techstacks?: (string | TechnologyStack)[];
  image?: string;
  features?: { title: string; description: string }[];
  links?: { label: string; url: string }[];
  screenshots?: string[];
};

export type TechnologyStack = {
  name: string;
  category?: string | null;
  label?: string | null;
};

type Props = {
  project: PublicProject;
  isAdmin: boolean;
  onEdit?: (project: PublicProject) => void;
  onDelete?: (project: PublicProject) => Promise<boolean>;
};

export default function ProjectCard({ project, isAdmin, onEdit, onDelete }: Props) {
  const [open, setOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const name = project.name || project.title || "Untitled Project";
  const description = project.short_description || project.description || "";
  const image = project.image || "/placeholder.png";
  const liveUrl = project.live_url || project.web_link;
  const isLiveDeployment = project.deployment === "Live / Deployed";
  const technologyStacks = (project.techstacks || []).map((technology) =>
    typeof technology === "string" ? { name: technology } : technology,
  );
  const technologiesByCategory = technologyStacks.reduce<Record<string, TechnologyStack[]>>(
    (groups, technology) => {
      const category = technology.category || "Other";
      groups[category] ||= [];
      groups[category].push(technology);
      return groups;
    },
    {},
  );

  const deploymentMessage = {
    "Source Code Only": "Source code is available where a repository link is provided.",
    "Local Demonstration Only": "This project is available for local demonstration.",
    "In Development": "This project is currently in development.",
    "Unavailable": "A public demonstration is currently unavailable.",
  }[project.deployment || ""] || "Project deployment status.";

  return (
    <>
      <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-[#d1d9e0] bg-white transition-all duration-200 hover:-translate-y-1 hover:border-[#1a7f37]/50 hover:shadow-lg dark:border-[#30363d] dark:bg-[#161b22] dark:hover:border-[#3fb950]/50">
        <button type="button" onClick={() => setOpen(true)} className="flex flex-1 cursor-pointer flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0969da]">
          <div className="relative h-44 w-full overflow-hidden bg-[#eff2f5] dark:bg-[#0d1117]">
            <Image src={image} alt={`${name} cover image`} className="object-cover transition-transform duration-300 group-hover:scale-[1.02]" fill sizes="(max-width: 768px) 100vw, 33vw" />
            {isAdmin && <span className={`absolute left-3 top-3 rounded-full border px-2 py-1 text-[11px] font-medium ${project.is_published === false ? "border-[#d1d9e0] bg-white/95 text-[#656d76] dark:border-[#484f58] dark:bg-[#161b22] dark:text-[#8b949e]" : "border-[#1a7f37]/20 bg-white/95 text-[#1a7f37] dark:border-[#3fb950]/30 dark:bg-[#0d1117]/90 dark:text-[#3fb950]"}`}>{project.is_published === false ? "Draft" : "Published"}</span>}
          </div>
          <div className="flex flex-1 flex-col p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="truncate text-base font-semibold text-[#1f2328] group-hover:underline dark:text-[#e6edf3]">{name}</h2>
                {project.subtitle && <p className="mt-1 text-xs text-[#656d76] dark:text-[#8b949e]">{project.subtitle}</p>}
              </div>
              {project.status && <span className="shrink-0 rounded-full border border-[#d1d9e0] px-2 py-0.5 text-[11px] text-[#656d76] dark:border-[#30363d] dark:text-[#8b949e]">{project.status}</span>}
            </div>
            <p className="mt-3 line-clamp-3 text-sm leading-5 text-[#656d76] dark:text-[#8b949e]">{description}</p>
            <div className="mt-auto flex flex-wrap gap-1.5 pt-4">{technologyStacks.slice(0, 5).map((stack) => <span key={stack.name} className="rounded-full bg-[#dafbe1] px-2.5 py-1 text-[11px] font-medium text-[#1a7f37] dark:bg-[#0f2419] dark:text-[#3fb950]">{stack.name}</span>)}{technologyStacks.length > 5 && <span className="px-1 py-1 text-[11px] text-[#656d76] dark:text-[#8b949e]">+{technologyStacks.length - 5}</span>}</div>
          </div>
        </button>
        {isAdmin && <div className="flex items-center justify-between border-t border-[#d1d9e0] px-3 py-2 dark:border-[#30363d]">
          <span className="text-xs text-[#656d76] dark:text-[#8b949e]">{project.project_type || "Project"}</span>
          <div className="flex gap-1">
            <Button type="button" variant="ghost" size="sm" onClick={() => onEdit?.(project)}><Pencil className="size-3.5" />Edit</Button>
            <Button type="button" variant="ghost" size="sm" className="text-[#cf222e] hover:text-[#cf222e] dark:text-[#f85149] dark:hover:text-[#f85149]" onClick={() => setDeleteOpen(true)}><Trash2 className="size-3.5" />Delete</Button>
          </div>
        </div>}
      </article>

      <Dialog open={deleteOpen} onOpenChange={(value) => !deleting && setDeleteOpen(value)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete this project?</DialogTitle>
            <DialogDescription>This will permanently delete <strong className="text-foreground">{name}</strong> and its saved features, links, and screenshots. This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={deleting} onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button type="button" variant="destructive" disabled={deleting} onClick={async () => {
              if (!onDelete) return;
              setDeleting(true);
              try {
                if (await onDelete(project)) setDeleteOpen(false);
              } catch {
                toast.error("Failed to delete project.");
              } finally {
                setDeleting(false);
              }
            }}>{deleting ? "Deleting..." : "Delete project"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92vh] max-w-4xl gap-0 overflow-y-auto rounded-xl border-[#d1d9e0] bg-white p-0 shadow-2xl dark:border-[#30363d] dark:bg-[#0d1117] sm:max-w-4xl">
          <div className="relative h-48 w-full bg-[#f6f8fa] dark:bg-[#161b22] sm:h-64">
            <Image src={image} alt={`${name} cover`} fill className="rounded-t-lg object-cover" sizes="(max-width: 768px) 100vw, 900px" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" aria-hidden="true" />
          </div>
          <div className="px-5 pb-7 sm:px-8">
            <DialogHeader className="gap-3 border-b border-[#d1d9e0] pb-5 pt-6 text-left dark:border-[#30363d]">
              <div className="flex flex-wrap items-center gap-2 pr-8">
                <DialogTitle className="text-2xl font-semibold tracking-tight text-[#1f2328] dark:text-[#e6edf3] sm:text-3xl">{name}</DialogTitle>
                {isLiveDeployment ? (
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#dafbe1] px-3 py-1 text-xs font-semibold text-[#116329] dark:bg-[#0f2419] dark:text-[#3fb950]">
                    <span className="relative flex size-2" aria-hidden="true">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#1a7f37] opacity-70 motion-reduce:animate-none dark:bg-[#3fb950]" />
                      <span className="relative inline-flex size-2 rounded-full bg-[#1a7f37] dark:bg-[#3fb950]" />
                    </span>
                    Live / Deployed
                  </span>
                ) : (
                  <span className="rounded-full border border-[#d1d9e0] bg-[#f6f8fa] px-2.5 py-1 text-xs font-medium text-[#57606a] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#8b949e]">{project.deployment || "Unavailable"}</span>
                )}
              </div>
              {project.subtitle && <DialogDescription className="text-base font-medium leading-6 text-[#57606a] dark:text-[#8b949e]">{project.subtitle}</DialogDescription>}
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#656d76] dark:text-[#8b949e]">
                {project.project_type && <span className="rounded-md border border-[#d1d9e0] px-2 py-1 dark:border-[#30363d]">{project.project_type}</span>}
                {project.year && <span>{project.year}</span>}
                {isAdmin && <span className={`rounded-full px-2 py-1 font-medium ${project.is_published === false ? "bg-[#f6f8fa] text-[#656d76] dark:bg-[#21262d] dark:text-[#8b949e]" : "bg-[#dafbe1] text-[#1a7f37] dark:bg-[#0f2419] dark:text-[#3fb950]"}`}>{project.is_published === false ? "Draft" : "Published"}</span>}
              </div>
            </DialogHeader>

            {description && <p className="mt-5 max-w-3xl text-sm leading-6 text-[#57606a] dark:text-[#c9d1d9]">{description}</p>}
            <div className="mt-5 flex flex-wrap gap-2">
              {project.deployment === "Live / Deployed" && liveUrl && <a href={liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-md bg-[#1f883d] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1a7f37]">Visit Live Website</a>}
              {(project.links || []).filter((link) => /github/i.test(link.label)).map((link) => <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-md border border-[#d1d9e0] bg-white px-4 py-2 text-sm font-semibold text-[#1f2328] transition-colors hover:bg-[#f6f8fa] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#e6edf3] dark:hover:bg-[#21262d]">GitHub Repository</a>)}
            </div>

            {project.deployment !== "Live / Deployed" && <p className="mt-5 rounded-lg border border-[#d1d9e0] bg-[#f6f8fa] px-4 py-3 text-sm leading-5 text-[#57606a] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#c9d1d9]">{deploymentMessage}</p>}
            {project.overview && <section className="mt-7 rounded-lg border border-[#d1d9e0] bg-[#f6f8fa] p-4 dark:border-[#30363d] dark:bg-[#161b22] sm:p-5"><h3 className="text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">Project Overview</h3><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-[#57606a] dark:text-[#c9d1d9]">{project.overview}</p></section>}
            {(project.features || []).length > 0 && (
              <section className="mt-7">
                <h3 className="text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">Key Features</h3>
                <ul className="mt-3 divide-y divide-[#d1d9e0] rounded-lg border border-[#d1d9e0] px-4 dark:divide-[#30363d] dark:border-[#30363d]">
                  {project.features?.map((feature, index) => (
                    <li key={`${feature.title}-${index}`} className="flex items-start gap-3 py-4 first:pt-4">
                      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-[#dafbe1] text-[#1a7f37] dark:bg-[#0f2419] dark:text-[#3fb950]"><Check className="size-4" /></span>
                      <div>
                        <h4 className="text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">{feature.title}</h4>
                        <p className="mt-1 text-sm leading-6 text-[#656d76] dark:text-[#8b949e]">{feature.description}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {technologyStacks.length > 0 && (
              <section className="mt-7">
                <h3 className="text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">Technology Stack</h3>
                <div className="mt-4 space-y-5">
                  {Object.entries(technologiesByCategory)
                    .sort(([categoryA], [categoryB]) => categoryA.localeCompare(categoryB))
                    .map(([category, technologies]) => (
                      <div key={category}>
                        <h4 className="text-xs font-medium uppercase tracking-wide text-[#656d76] dark:text-[#8b949e]">{category}</h4>
                        <ul className="mt-2 divide-y divide-[#d1d9e0] rounded-lg border border-[#d1d9e0] dark:divide-[#30363d] dark:border-[#30363d]">
                          {technologies.map((technology) => (
                            <li key={technology.name} className="flex flex-col gap-1 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                              <span className="inline-flex w-fit rounded-full border border-[#d1d9e0] bg-[#f6f8fa] px-2.5 py-1 text-xs font-medium text-[#1f2328] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#e6edf3]">{technology.name}</span>
                              <span className="text-xs text-[#656d76] dark:text-[#8b949e]">{technology.label || "Details pending review"}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                </div>
              </section>
            )}
            {(project.screenshots || []).length > 0 && <section className="mt-7"><h3 className="text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">Screenshots</h3><div className="mt-3 grid gap-3 sm:grid-cols-2">{project.screenshots?.map((image, index) => <Image key={image} src={image} alt={`${name} screenshot ${index + 1}`} width={800} height={500} className="h-auto w-full rounded-lg border border-[#d1d9e0] object-cover dark:border-[#30363d]" />)}</div></section>}
            <section className="mt-7"><h3 className="text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">Project Details</h3><dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{[["Project Type", project.project_type || "Other"], ["Year", project.year || "-"], ["Development Status", project.status || "-"], ["Responsive", project.is_responsive ? "Yes" : "No"]].map(([label, value]) => <div key={label} className="rounded-lg border border-[#d1d9e0] bg-white p-3 dark:border-[#30363d] dark:bg-[#161b22]"><dt className="text-xs text-[#656d76] dark:text-[#8b949e]">{label}</dt><dd className="mt-1 text-sm font-medium text-[#1f2328] dark:text-[#e6edf3]">{value}</dd></div>)}</dl></section>
            {(project.links || []).filter((link) => !/github/i.test(link.label)).length > 0 && <section className="mt-7"><h3 className="text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">Additional Links</h3><div className="mt-3 flex flex-wrap gap-2">{project.links?.filter((link) => !/github/i.test(link.label)).map((link) => <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="rounded-md border border-[#d1d9e0] px-3 py-2 text-sm font-medium text-[#1f2328] transition-colors hover:bg-[#f6f8fa] dark:border-[#30363d] dark:text-[#e6edf3] dark:hover:bg-[#161b22]">{link.label}</a>)}</div></section>}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
