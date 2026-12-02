"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, ChevronDown, ImagePlus, Plus, X } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";
import { isAxiosError } from "axios";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";

type TechnologyOption = {
  id: number;
  name: string;
  category: string | null;
  label: string | null;
};
type Feature = { title: string; description: string };
type LinkItem = { label: string; url: string };
export type ProjectFormData = {
  id?: number;
  name: string;
  subtitle: string;
  short_description: string;
  overview: string;
  features: Feature[];
  tech_stack: string[];
  project_type: string;
  deployment: string;
  live_url: string;
  year: string;
  status: string;
  is_responsive: boolean;
  is_published: boolean;
  links: LinkItem[];
  thumbnail?: string;
  screenshots: string[];
};

type Props = {
  project?: ProjectFormData;
  onSaved: () => void;
  onCancel?: () => void;
  onRegisterCloseHandler: (handler: (() => Promise<boolean>) | null) => void;
};

const emptyProject: ProjectFormData = {
  name: "", subtitle: "", short_description: "", overview: "",
  features: [], tech_stack: [], project_type: "Personal Project",
  deployment: "Unavailable", live_url: "", year: "",
  status: "Completed", is_responsive: false, is_published: true,
  links: [], screenshots: [],
};

const technologyCategories = [
  "Frontend",
  "Backend",
  "Database",
  "UI Frameworks and Styling",
  "Authentication and Security",
  "APIs and Integrations",
  "Development Tools",
  "Deployment and Hosting",
  "Other",
];

export default function InsertProjectModal({ project, onSaved, onCancel, onRegisterCloseHandler }: Props) {
  const [form, setForm] = useState<ProjectFormData>(project || emptyProject);
  const [dirty, setDirty] = useState(false);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [screenshots, setScreenshots] = useState<File[]>([]);
  const [techOptions, setTechOptions] = useState<TechnologyOption[]>([]);
  const [technologyPickerOpen, setTechnologyPickerOpen] = useState(false);
  const technologyPickerRef = useRef<HTMLElement>(null);
  const [newTech, setNewTech] = useState("");
  const [newTechCategory, setNewTechCategory] = useState("");
  const [newTechLabel, setNewTechLabel] = useState("");
  const [addingTech, setAddingTech] = useState(false);
  const [managingTech, setManagingTech] = useState(false);
  const [editingTechId, setEditingTechId] = useState("");
  const [editingTechName, setEditingTechName] = useState("");
  const [editingTechCategory, setEditingTechCategory] = useState("");
  const [editingTechLabel, setEditingTechLabel] = useState("");
  const [savingTech, setSavingTech] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(project || emptyProject);
    setDirty(false);
    setThumbnail(null);
    setScreenshots([]);
  }, [project]);

  useEffect(() => {
    api.get("/api/admin/tech-stacks")
      .then((response) => setTechOptions(response.data.data || []))
      .catch(() => toast.error("Failed to load technology options."));
  }, []);

  useEffect(() => {
    if (!technologyPickerOpen) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (event.target instanceof Node && !technologyPickerRef.current?.contains(event.target)) {
        setTechnologyPickerOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setTechnologyPickerOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [technologyPickerOpen]);

  const setField = <K extends keyof ProjectFormData>(key: K, value: ProjectFormData[K]) =>
    {
      setDirty(true);
      setForm((current) => ({ ...current, [key]: value }));
    };

  const addTech = (name: string) => {
    if (name && !form.tech_stack.some((item) => item.toLowerCase() === name.toLowerCase())) {
      setField("tech_stack", [...form.tech_stack, name]);
    }
  };

  const saveNewTech = async () => {
    const name = newTech.trim();
    const category = newTechCategory;
    const label = newTechLabel.trim();
    if (!name || !category || !label) {
      toast.error("Technology name, category, and label are required.");
      return;
    }
    try {
      const response = await api.post("/api/admin/tech-stacks", { name, category, label });
      const saved = response.data.data;
      setTechOptions((current) => [...current.filter((item) => item.id !== saved.id), saved].sort((a, b) => a.name.localeCompare(b.name)));
      addTech(saved.name);
      setTechnologyPickerOpen(true);
      setNewTech("");
      setNewTechCategory("");
      setNewTechLabel("");
      setAddingTech(false);
      toast.success(`Saved ${saved.name} to technology options.`);
    } catch (error: unknown) {
      toast.error(isAxiosError<{ message?: string }>(error) ? error.response?.data?.message || "Failed to add technology." : "Failed to add technology.");
    }
  };

  const selectTechToEdit = (id: string) => {
    setEditingTechId(id);
    const technology = techOptions.find((item) => String(item.id) === id);
    setEditingTechName(technology?.name || "");
    setEditingTechCategory(technology?.category || "");
    setEditingTechLabel(technology?.label || "");
  };

  const saveEditedTech = async () => {
    const id = Number(editingTechId);
    const name = editingTechName.trim();
    const category = editingTechCategory;
    const label = editingTechLabel.trim();
    if (!id || !name || !category || !label) {
      toast.error("Technology name, category, and label are required.");
      return;
    }

    setSavingTech(true);
    try {
      const response = await api.put(`/api/admin/tech-stacks/${id}`, { name, category, label });
      const saved: TechnologyOption = response.data.data;
      setTechOptions((current) => [...current.filter((item) => item.id !== saved.id), saved].sort((a, b) => a.name.localeCompare(b.name)));
      setForm((current) => ({
        ...current,
        tech_stack: current.tech_stack.map((item) => item.toLowerCase() === (techOptions.find((option) => option.id === id)?.name || "").toLowerCase() ? saved.name : item),
      }));
      toast.success(`Updated ${saved.name}.`);
    } catch (error: unknown) {
      toast.error(isAxiosError<{ message?: string }>(error) ? error.response?.data?.message || "Failed to update technology." : "Failed to update technology.");
    } finally {
      setSavingTech(false);
    }
  };

  const saveProject = useCallback(async (isPublished: boolean, successMessage?: string) => {
    if (isPublished && (!form.name.trim() || !form.short_description.trim())) {
      toast.error("Project name and short description are required.");
      return false;
    }
    if (isPublished && form.deployment === "Live / Deployed" && !form.live_url.trim()) {
      toast.error("Live URL is required for deployed projects.");
      return false;
    }
    if (isPublished && form.features.some((item) => !item.title.trim() || !item.description.trim())) {
      toast.error("Each feature requires a title and description.");
      return false;
    }
    for (const link of isPublished ? form.links : []) {
      if (!link.label.trim() || !link.url.trim()) {
        toast.error("Each additional link requires a label and URL.");
        return false;
      }
      try { new URL(link.url); } catch {
        toast.error("Each additional link must be a valid URL.");
        return false;
      }
    }

    setSaving(true);
    const data = new FormData();
    data.set("name", form.name);
    data.set("subtitle", form.subtitle);
    data.set("short_description", form.short_description);
    data.set("overview", form.overview);
    data.set("project_type", form.project_type);
    data.set("deployment", form.deployment);
    data.set("live_url", form.live_url);
    data.set("year", form.year);
    data.set("status", form.status);
    data.set("is_responsive", String(form.is_responsive));
    data.set("is_published", String(isPublished));
    data.set("features", JSON.stringify(form.features));
    data.set("links", JSON.stringify(form.links));
    data.set("screenshots", JSON.stringify(form.screenshots));
    form.tech_stack.forEach((tech) => data.append("tech_stack", tech));
    if (thumbnail) data.append("proj_cover_image", thumbnail);
    screenshots.forEach((file) => data.append("proj_screenshots", file));

    try {
      if (form.id) await api.put(`/api/admin/projects/${form.id}`, data);
      else await api.post("/api/admin/projects", data);
      toast.success(successMessage || (isPublished
        ? form.id ? "Project updated successfully." : "Project published successfully."
        : "Project saved as a draft."));
      onSaved();
      return true;
    } catch (error: unknown) {
      toast.error(isAxiosError<{ message?: string }>(error) ? error.response?.data?.message || "Failed to save project." : "Failed to save project.");
      return false;
    } finally {
      setSaving(false);
    }
  }, [form, thumbnail, screenshots, onSaved]);

  const saveOnLeave = useCallback(async () => {
    if (saving || !dirty) return !saving;
    const isPublished = project ? Boolean(project.is_published) : false;
    return saveProject(
      isPublished,
      project ? "Project changes saved." : "Draft saved automatically.",
    );
  }, [dirty, project, saveProject, saving]);

  useEffect(() => {
    onRegisterCloseHandler(saveOnLeave);
    return () => onRegisterCloseHandler(null);
  }, [onRegisterCloseHandler, saveOnLeave]);

  const requiredMark = <span className="ml-1 text-[#cf222e] dark:text-[#f85149]">*</span>;
  const fieldClassName = "border-[#d1d9e0] bg-white dark:border-[#30363d] dark:bg-[#0d1117]";
  const textAreaClassName = `w-full rounded-md border ${fieldClassName} px-3 py-2 text-sm outline-none transition focus-visible:border-[#1a7f37] focus-visible:ring-2 focus-visible:ring-[#1a7f37]/20 dark:focus-visible:border-[#3fb950] dark:focus-visible:ring-[#3fb950]/20`;
  const sectionTitle = (title: string, description: string) => (
    <div className="mb-4 border-b border-[#d1d9e0] pb-3 dark:border-[#30363d]">
      <h3 className="border-l-2 border-[#1a7f37] pl-3 text-sm font-semibold text-[#1f2328] dark:border-[#3fb950] dark:text-[#e6edf3]">{title}</h3>
      <p className="mt-1 pl-3 text-xs text-[#656d76] dark:text-[#8b949e]">{description}</p>
    </div>
  );

  return (
    <div className="flex h-[92dvh] max-h-[92dvh] min-h-0 w-full min-w-0 max-w-full flex-col overflow-x-hidden">
      <DialogHeader className="border-b border-[#d1d9e0] bg-[#f6f8fa] px-5 py-4 dark:border-[#30363d] dark:bg-[#161b22] sm:px-7">
        <DialogTitle className="text-xl font-semibold tracking-tight text-[#1f2328] dark:text-[#e6edf3]">{form.id ? "Edit Project" : "Add New Project"}</DialogTitle>
        <DialogDescription className="text-sm text-[#656d76] dark:text-[#8b949e]">
          Add the details people need to understand your work. Fields marked with
          <span className="font-semibold text-[#cf222e] dark:text-[#f85149]"> *</span> are required.
        </DialogDescription>
      </DialogHeader>
      <div className="min-h-0 min-w-0 flex-1 space-y-7 overflow-x-hidden overflow-y-auto px-5 py-5 sm:px-7">
        <section>
          {sectionTitle("Basic Information", "Start with a clear title and a concise summary.")}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="project-name">Project Name{requiredMark}</Label>
              <Input id="project-name" className={fieldClassName} required value={form.name} onChange={(e) => setField("name", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="project-subtitle">Subtitle <span className="font-normal text-[#656d76] dark:text-[#8b949e]">(optional)</span></Label>
              <Input id="project-subtitle" className={fieldClassName} placeholder="A short supporting line" value={form.subtitle} onChange={(e) => setField("subtitle", e.target.value)} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="project-short-description">Short Description{requiredMark}</Label>
              <textarea id="project-short-description" required className={`${textAreaClassName} min-h-20`} placeholder="Summarize what the project does..." value={form.short_description} onChange={(e) => setField("short_description", e.target.value)} />
            </div>
          </div>
        </section>

        <section>
          {sectionTitle("Project Overview", "Share more context, including the purpose and the problem it solves.")}
          <Label htmlFor="project-overview" className="sr-only">Project Overview</Label>
          <textarea id="project-overview" rows={6} placeholder="Describe the project, its purpose, and the problem it solves..." className={`${textAreaClassName} min-h-32 resize-y leading-6`} value={form.overview} onChange={(e) => setField("overview", e.target.value)} />
        </section>

        <section>
          {sectionTitle("Key Features", "Highlight the most useful or interesting parts of the project.")}
          <div className="space-y-3">
          {form.features.map((feature, index) => (
            <div key={index} className="grid gap-3 rounded-lg border border-[#d1d9e0] bg-[#f6f8fa] p-3 dark:border-[#30363d] dark:bg-[#161b22] sm:grid-cols-[1fr_auto]">
              <div className="flex items-center justify-between sm:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#656d76] dark:text-[#8b949e]">Feature {index + 1}</p>
                <Button type="button" variant="ghost" size="icon" aria-label={`Remove feature ${index + 1}`} onClick={() => setField("features", form.features.filter((_, i) => i !== index))}><X className="size-4" /></Button>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`feature-title-${index}`}>Feature Title{requiredMark}</Label>
                <Input id={`feature-title-${index}`} className={fieldClassName} required placeholder="e.g. Applicant tracking" value={feature.title} onChange={(e) => setField("features", form.features.map((item, i) => i === index ? { ...item, title: e.target.value } : item))} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor={`feature-description-${index}`}>Description{requiredMark}</Label>
                <textarea id={`feature-description-${index}`} className={`${textAreaClassName} min-h-16`} required placeholder="Explain what this feature does..." value={feature.description} onChange={(e) => setField("features", form.features.map((item, i) => i === index ? { ...item, description: e.target.value } : item))} />
              </div>
            </div>
          ))}
            <Button type="button" variant="outline" className="border-[#d1d9e0] text-[#1f2328] hover:bg-[#f6f8fa] dark:border-[#30363d] dark:text-[#e6edf3] dark:hover:bg-[#21262d]" onClick={() => setField("features", [...form.features, { title: "", description: "" }])}><Plus className="mr-2 size-4" />Add Feature</Button>
          </div>
        </section>

        <section ref={technologyPickerRef}>
          {sectionTitle("Technology Stack", "Choose the technologies used to build this project.")}
          <div className="flex min-w-0 flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              aria-label="Select technology"
              aria-expanded={technologyPickerOpen}
              aria-controls="technology-options"
              className={`h-9 min-w-0 w-full flex-1 basis-full justify-between sm:w-auto sm:basis-auto ${fieldClassName}`}
              onClick={() => setTechnologyPickerOpen((open) => !open)}
            >
              Select technology to add
              <ChevronDown className={`size-4 transition-transform ${technologyPickerOpen ? "rotate-180" : ""}`} />
            </Button>
            <Button type="button" variant="outline" className="border-[#d1d9e0] dark:border-[#30363d]" onClick={() => { setAddingTech((value) => !value); setManagingTech(false); setTechnologyPickerOpen(true); }}>
              <Plus className="size-4" />Add technology
            </Button>
            <Button type="button" variant="outline" className="border-[#d1d9e0] dark:border-[#30363d]" onClick={() => { setManagingTech((value) => !value); setAddingTech(false); }}>
              Edit technology details
            </Button>
          </div>
          {technologyPickerOpen && (
            <div id="technology-options" role="listbox" aria-label="Technology options" className="mt-2 max-h-64 space-y-3 overflow-y-auto rounded-md border border-[#d1d9e0] bg-white p-2 dark:border-[#30363d] dark:bg-[#0d1117]">
              {technologyCategories.map((category) => {
                const options = techOptions.filter((tech) => (tech.category || "Needs review") === category);
                return options.length > 0 ? (
                  <div key={category}>
                    <p className="mb-1 rounded bg-[#ddf4e4] px-2 py-1 text-xs font-bold uppercase tracking-wider text-[#116329] dark:bg-[#12261e] dark:text-[#3fb950]">{category}</p>
                    <div className="space-y-1">
                      {options.map((tech) => {
                        const selected = form.tech_stack.some((item) => item.toLowerCase() === tech.name.toLowerCase());
                        return (
                          <button
                            key={tech.id}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            disabled={selected}
                            className={`flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-sm ${selected ? "cursor-not-allowed bg-[#f6f8fa] text-[#8c959f] dark:bg-[#161b22] dark:text-[#6e7681]" : "text-[#1f2328] hover:bg-[#f6f8fa] dark:text-[#e6edf3] dark:hover:bg-[#161b22]"}`}
                            onClick={() => addTech(tech.name)}
                          >
                            <span>{tech.name}<span className="ml-2 text-xs text-[#656d76] dark:text-[#8b949e]">{tech.label || "Needs review"}</span></span>
                            {selected && <span className="flex items-center gap-1 text-xs"><Check className="size-3" />Added</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null;
              })}
              {techOptions.some((tech) => !tech.category) && (
                <div>
                  <p className="mb-1 rounded bg-[#ddf4e4] px-2 py-1 text-xs font-bold uppercase tracking-wider text-[#116329] dark:bg-[#12261e] dark:text-[#3fb950]">Needs review</p>
                  <div className="space-y-1">
                    {techOptions.filter((tech) => !tech.category).map((tech) => {
                      const selected = form.tech_stack.some((item) => item.toLowerCase() === tech.name.toLowerCase());
                      return (
                        <button
                          key={tech.id}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          disabled={selected}
                          className={`flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-sm ${selected ? "cursor-not-allowed bg-[#f6f8fa] text-[#8c959f] dark:bg-[#161b22] dark:text-[#6e7681]" : "text-[#1f2328] hover:bg-[#f6f8fa] dark:text-[#e6edf3] dark:hover:bg-[#161b22]"}`}
                          onClick={() => addTech(tech.name)}
                        >
                          <span>{tech.name} <span className="ml-2 text-xs text-[#656d76] dark:text-[#8b949e]">Needs review</span></span>
                          {selected && <span className="flex items-center gap-1 text-xs"><Check className="size-3" />Added</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              {techOptions.length === 0 && <p className="px-2 py-1 text-sm text-[#656d76] dark:text-[#8b949e]">No technology options available.</p>}
            </div>
          )}
          {addingTech && (
            <div className="mt-3 rounded-lg border border-[#d1d9e0] bg-[#f6f8fa] p-3 dark:border-[#30363d] dark:bg-[#161b22]">
              <p className="mb-3 text-sm font-medium">Add a technology</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5"><Label htmlFor="new-tech-name">Technology Name{requiredMark}</Label><Input id="new-tech-name" className={fieldClassName} placeholder="e.g. Docker" value={newTech} onChange={(e) => setNewTech(e.target.value)} /></div>
                <div className="space-y-1.5"><Label htmlFor="new-tech-category">Category{requiredMark}</Label><select id="new-tech-category" className={`h-9 w-full rounded-md border px-3 text-sm text-[#1f2328] dark:text-[#e6edf3] ${fieldClassName}`} value={newTechCategory} onChange={(e) => setNewTechCategory(e.target.value)}><option value="">Select category</option>{technologyCategories.map((category) => <option key={category} value={category}>{category}</option>)}</select></div>
                <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="new-tech-label">Label / Purpose{requiredMark}</Label><Input id="new-tech-label" className={fieldClassName} placeholder="e.g. Containerization" value={newTechLabel} onChange={(e) => setNewTechLabel(e.target.value)} /></div>
              </div>
              <Button type="button" className="mt-3 bg-[#1f883d] text-white hover:bg-[#1a7f37]" onClick={saveNewTech}>Save technology</Button>
            </div>
          )}
          {managingTech && (
            <div className="mt-3 rounded-lg border border-[#d1d9e0] bg-[#f6f8fa] p-3 dark:border-[#30363d] dark:bg-[#161b22]">
              <p className="mb-3 text-sm font-medium">Review or edit a technology</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="edit-tech-select">Technology</Label><select id="edit-tech-select" className={`h-9 w-full rounded-md border px-3 text-sm text-[#1f2328] dark:text-[#e6edf3] ${fieldClassName}`} value={editingTechId} onChange={(e) => selectTechToEdit(e.target.value)}><option value="">Select a technology</option>{techOptions.map((tech) => <option key={tech.id} value={tech.id}>{tech.name}{tech.category && tech.label ? ` — ${tech.category} / ${tech.label}` : " — Needs review"}</option>)}</select></div>
                {editingTechId && <>
                  <div className="space-y-1.5"><Label htmlFor="edit-tech-name">Technology Name{requiredMark}</Label><Input id="edit-tech-name" className={fieldClassName} value={editingTechName} onChange={(e) => setEditingTechName(e.target.value)} /></div>
                  <div className="space-y-1.5"><Label htmlFor="edit-tech-category">Category{requiredMark}</Label><select id="edit-tech-category" className={`h-9 w-full rounded-md border px-3 text-sm text-[#1f2328] dark:text-[#e6edf3] ${fieldClassName}`} value={editingTechCategory} onChange={(e) => setEditingTechCategory(e.target.value)}><option value="">Select category</option>{technologyCategories.map((category) => <option key={category} value={category}>{category}</option>)}</select></div>
                  <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="edit-tech-label">Label / Purpose{requiredMark}</Label><Input id="edit-tech-label" className={fieldClassName} value={editingTechLabel} onChange={(e) => setEditingTechLabel(e.target.value)} /></div>
                  <Button type="button" className="w-fit bg-[#1f883d] text-white hover:bg-[#1a7f37]" disabled={savingTech} onClick={saveEditedTech}>{savingTech ? "Saving..." : "Save technology details"}</Button>
                </>}
              </div>
            </div>
          )}
          <div className="mt-4 space-y-3">
            {Object.entries(form.tech_stack.reduce<Record<string, string[]>>((groups, name) => {
              const technology = techOptions.find((item) => item.name.toLowerCase() === name.toLowerCase());
              const category = technology?.category || "Needs review";
              groups[category] ||= [];
              groups[category].push(name);
              return groups;
            }, {})).map(([category, names]) => (
              <div key={category}>
                <h4 className="mb-2 inline-flex rounded-md border border-[#aceebb] bg-[#ddf4e4] px-2 py-1 text-xs font-bold uppercase tracking-wider text-[#116329] dark:border-[#238636] dark:bg-[#12261e] dark:text-[#3fb950]">{category}</h4>
                <div className="flex flex-wrap gap-2">
                  {names.map((name) => {
                    const technology = techOptions.find((item) => item.name.toLowerCase() === name.toLowerCase());
                    return <span key={name} className="inline-flex items-center gap-2 rounded-lg border border-[#d1d9e0] bg-white px-3 py-2 text-sm dark:border-[#30363d] dark:bg-[#0d1117]"><span><span className="font-medium">{name}</span><span className="ml-2 text-xs text-[#656d76] dark:text-[#8b949e]">{technology?.label || "Needs review"}</span></span><button type="button" aria-label={`Remove ${name}`} onClick={() => setField("tech_stack", form.tech_stack.filter((item) => item !== name))}><X className="size-3" /></button></span>;
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          {sectionTitle("Project Details", "Set the project type, status, and deployment information.")}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label htmlFor="project-type">Project Type</Label><select id="project-type" className={`h-9 w-full rounded-md border px-3 text-sm text-[#1f2328] dark:text-[#e6edf3] ${fieldClassName}`} value={form.project_type} onChange={(e) => setField("project_type", e.target.value)}>{["Personal Project","Academic Project","Mini Capstone","Capstone Project","Client Project","Group Project","Other"].map((item) => <option key={item}>{item}</option>)}</select></div>
            <div className="space-y-1.5"><Label htmlFor="project-year">Year</Label><Input id="project-year" className={fieldClassName} type="number" min="1980" max="2100" value={form.year} onChange={(e) => setField("year", e.target.value)} /></div>
            <div className="space-y-1.5"><Label htmlFor="project-status">Status</Label><select id="project-status" className={`h-9 w-full rounded-md border px-3 text-sm text-[#1f2328] dark:text-[#e6edf3] ${fieldClassName}`} value={form.status} onChange={(e) => setField("status", e.target.value)}>{["Completed","In Development","Ongoing","On Hold","Archived"].map((item) => <option key={item}>{item}</option>)}</select></div>
            <div className="space-y-1.5"><Label htmlFor="project-deployment">Deployment</Label><select id="project-deployment" className={`h-9 w-full rounded-md border px-3 text-sm text-[#1f2328] dark:text-[#e6edf3] ${fieldClassName}`} value={form.deployment} onChange={(e) => setField("deployment", e.target.value)}>{["Live / Deployed","Source Code Only","Local Demonstration Only","In Development","Unavailable"].map((item) => <option key={item}>{item}</option>)}</select></div>
          </div>
        </section>

        <section>
          {sectionTitle("Deployment & Visibility", "The live URL is only required for projects marked as deployed.")}
          <div className="grid gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="live-url">Primary Live Website URL{form.deployment === "Live / Deployed" ? requiredMark : <span className="ml-1 font-normal text-[#656d76] dark:text-[#8b949e]">(optional)</span>}</Label>
              <Input id="live-url" className={fieldClassName} type="url" required={form.deployment === "Live / Deployed"} placeholder="https://example.com" value={form.live_url} onChange={(e) => setField("live_url", e.target.value)} />
            </div>
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#d1d9e0] p-3 dark:border-[#30363d]">
              <input className="mt-1 accent-[#1a7f37]" type="checkbox" checked={form.is_responsive} onChange={(e) => setField("is_responsive", e.target.checked)} />
              <span><span className="block text-sm font-medium">Responsive project</span><span className="text-xs text-[#656d76] dark:text-[#8b949e]">Optimized for mobile and desktop.</span></span>
            </label>
            <div className="rounded-lg border border-[#d1d9e0] bg-[#f6f8fa] p-3 dark:border-[#30363d] dark:bg-[#161b22]">
              <p className="text-sm font-medium">Visibility: {form.id ? form.is_published ? "Published" : "Draft" : "Not yet published"}</p>
              <p className="mt-1 text-xs text-[#656d76] dark:text-[#8b949e]">Use “Save as Draft” to keep this project private, or publish it with the green button.</p>
            </div>
          </div>
        </section>

        <section>
          {sectionTitle("Additional Links", "Add repository links, demos, or related resources.")}
          <div className="space-y-3">
          {form.links.map((link, index) => (
            <div key={index} className="grid items-end gap-3 rounded-lg border border-[#d1d9e0] bg-[#f6f8fa] p-3 dark:border-[#30363d] dark:bg-[#161b22] sm:grid-cols-[1fr_2fr_auto]">
              <div className="space-y-1.5"><Label htmlFor={`link-label-${index}`}>Link Label{requiredMark}</Label><Input id={`link-label-${index}`} className={fieldClassName} required placeholder="e.g. GitHub" value={link.label} onChange={(e) => setField("links", form.links.map((item, i) => i === index ? { ...item, label: e.target.value } : item))} /></div>
              <div className="space-y-1.5"><Label htmlFor={`link-url-${index}`}>URL{requiredMark}</Label><Input id={`link-url-${index}`} className={fieldClassName} required type="url" placeholder="https://..." value={link.url} onChange={(e) => setField("links", form.links.map((item, i) => i === index ? { ...item, url: e.target.value } : item))} /></div>
              <Button type="button" variant="ghost" size="icon" aria-label={`Remove link ${index + 1}`} onClick={() => setField("links", form.links.filter((_, i) => i !== index))}><X className="size-4" /></Button>
            </div>
          ))}
            <Button type="button" variant="outline" className="border-[#d1d9e0] text-[#1f2328] hover:bg-[#f6f8fa] dark:border-[#30363d] dark:text-[#e6edf3] dark:hover:bg-[#21262d]" onClick={() => setField("links", [...form.links, { label: "", url: "" }])}><Plus className="mr-2 size-4" />Add Link</Button>
          </div>
        </section>

        <section>
          {sectionTitle("Images & Screenshots", "Upload image files to make the project easier to explore.")}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="relative flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-[#d1d9e0] bg-[#f6f8fa] p-5 text-center transition hover:border-[#1a7f37] dark:border-[#30363d] dark:bg-[#161b22] dark:hover:border-[#3fb950]">
              <ImagePlus className="size-5 text-[#1a7f37] dark:text-[#3fb950]" />
              <span className="text-sm font-medium">Project Thumbnail</span>
              <span className="text-xs text-[#656d76] dark:text-[#8b949e]">{thumbnail?.name || "Choose JPG, PNG, or WebP"}</span>
              <input className="absolute inset-0 h-full w-full cursor-pointer opacity-0" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { setThumbnail(e.target.files?.[0] || null); setDirty(true); }} />
            </label>
            <label className="relative flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-[#d1d9e0] bg-[#f6f8fa] p-5 text-center transition hover:border-[#1a7f37] dark:border-[#30363d] dark:bg-[#161b22] dark:hover:border-[#3fb950]">
              <ImagePlus className="size-5 text-[#1a7f37] dark:text-[#3fb950]" />
              <span className="text-sm font-medium">Project Screenshots</span>
              <span className="text-xs text-[#656d76] dark:text-[#8b949e]">{screenshots.length ? `${screenshots.length} file${screenshots.length === 1 ? "" : "s"} selected` : "Choose one or more images"}</span>
              <input className="absolute inset-0 h-full w-full cursor-pointer opacity-0" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => { setScreenshots(Array.from(e.target.files || [])); setDirty(true); }} />
            </label>
          </div>
          {form.thumbnail && !thumbnail && <p className="mt-2 text-xs text-[#656d76] dark:text-[#8b949e]">Existing thumbnail will be preserved.</p>}
          {form.screenshots.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{form.screenshots.map((image, index) => <div key={image} className="flex items-center gap-2 rounded-md border border-[#d1d9e0] px-2 py-1 text-xs dark:border-[#30363d]"><span>Screenshot {index + 1}</span><button type="button" aria-label={`Remove screenshot ${index + 1}`} onClick={() => setField("screenshots", form.screenshots.filter((_, i) => i !== index))}><X className="size-3" /></button></div>)}</div>}
        </section>
      </div>
      <DialogFooter className="border-t border-[#d1d9e0] bg-[#f6f8fa] px-5 py-4 dark:border-[#30363d] dark:bg-[#161b22] sm:px-7">
        <Button type="button" variant="outline" className="border-[#d1d9e0] dark:border-[#30363d]" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="button" variant="outline" className="border-[#d1d9e0] bg-[#eaeef2] text-[#424a53] hover:bg-[#d8dee4] dark:border-[#484f58] dark:bg-[#30363d] dark:text-[#e6edf3] dark:hover:bg-[#3d444d]" onClick={() => void saveProject(false)} disabled={saving}>{saving ? "Saving..." : "Save as Draft"}</Button>
        <Button type="button" className="bg-[#1f883d] text-white hover:bg-[#1a7f37]" onClick={() => void saveProject(true)} disabled={saving}>{saving ? "Saving..." : form.id && form.is_published ? "Save Changes" : "Publish Project"}</Button>
      </DialogFooter>
    </div>
  );
}
