"use client";

import { useEffect, useState } from "react";
import { ImagePlus, Plus, X } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";
import { isAxiosError } from "axios";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";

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
};

const emptyProject: ProjectFormData = {
  name: "", subtitle: "", short_description: "", overview: "",
  features: [], tech_stack: [], project_type: "Personal Project",
  deployment: "Unavailable", live_url: "", year: "",
  status: "Completed", is_responsive: false, is_published: true,
  links: [], screenshots: [],
};

export default function InsertProjectModal({ project, onSaved, onCancel }: Props) {
  const [form, setForm] = useState<ProjectFormData>(project || emptyProject);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [screenshots, setScreenshots] = useState<File[]>([]);
  const [techOptions, setTechOptions] = useState<string[]>([]);
  const [selectedTech, setSelectedTech] = useState("");
  const [newTech, setNewTech] = useState("");
  const [addingTech, setAddingTech] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(project || emptyProject);
  }, [project]);

  useEffect(() => {
    api.get("/api/admin/tech-stacks")
      .then((response) => setTechOptions(response.data.data || []))
      .catch(() => toast.error("Failed to load technology options."));
  }, []);

  const setField = <K extends keyof ProjectFormData>(key: K, value: ProjectFormData[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const addTech = (name: string) => {
    if (name && !form.tech_stack.some((item) => item.toLowerCase() === name.toLowerCase())) {
      setField("tech_stack", [...form.tech_stack, name]);
    }
    setSelectedTech("");
  };

  const saveNewTech = async () => {
    const name = newTech.trim();
    if (!name) return;
    try {
      const response = await api.post("/api/admin/tech-stacks", { name });
      const saved = response.data.data;
      setTechOptions((current) => current.some((item) => item.toLowerCase() === saved.toLowerCase()) ? current : [...current, saved].sort());
      addTech(saved);
      setNewTech("");
      setAddingTech(false);
      toast.success(`Added ${saved} to technology options.`);
    } catch (error: unknown) {
      toast.error(isAxiosError<{ message?: string }>(error) ? error.response?.data?.message || "Failed to add technology." : "Failed to add technology.");
    }
  };

  const submit = async () => {
    if (!form.name.trim() || !form.short_description.trim()) {
      toast.error("Project name and short description are required.");
      return;
    }
    if (form.deployment === "Live / Deployed" && !form.live_url.trim()) {
      toast.error("Live URL is required for deployed projects.");
      return;
    }
    if (form.features.some((item) => !item.title.trim() || !item.description.trim())) {
      toast.error("Each feature requires a title and description.");
      return;
    }
    for (const link of form.links) {
      if (!link.label.trim() || !link.url.trim()) {
        toast.error("Each additional link requires a label and URL.");
        return;
      }
      try { new URL(link.url); } catch {
        toast.error("Each additional link must be a valid URL.");
        return;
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
    data.set("is_published", String(form.is_published));
    data.set("features", JSON.stringify(form.features));
    data.set("links", JSON.stringify(form.links));
    data.set("screenshots", JSON.stringify(form.screenshots));
    form.tech_stack.forEach((tech) => data.append("tech_stack", tech));
    if (thumbnail) data.append("proj_cover_image", thumbnail);
    screenshots.forEach((file) => data.append("proj_screenshots", file));

    try {
      if (form.id) await api.put(`/api/admin/projects/${form.id}`, data);
      else await api.post("/api/admin/projects", data);
      toast.success(form.id ? "Project updated successfully." : "Project added successfully.");
      onSaved();
    } catch (error: unknown) {
      toast.error(isAxiosError<{ message?: string }>(error) ? error.response?.data?.message || "Failed to save project." : "Failed to save project.");
    } finally {
      setSaving(false);
    }
  };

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
    <div className="flex max-h-[92vh] min-h-0 flex-col">
      <DialogHeader className="border-b border-[#d1d9e0] bg-[#f6f8fa] px-5 py-4 dark:border-[#30363d] dark:bg-[#161b22] sm:px-7">
        <DialogTitle className="text-xl font-semibold tracking-tight text-[#1f2328] dark:text-[#e6edf3]">{form.id ? "Edit Project" : "Add New Project"}</DialogTitle>
        <DialogDescription className="text-sm text-[#656d76] dark:text-[#8b949e]">
          Add the details people need to understand your work. Fields marked with
          <span className="font-semibold text-[#cf222e] dark:text-[#f85149]"> *</span> are required.
        </DialogDescription>
      </DialogHeader>
      <div className="min-h-0 flex-1 space-y-7 overflow-y-auto px-5 py-5 sm:px-7">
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

        <section>
          {sectionTitle("Technology Stack", "Choose the technologies used to build this project.")}
          <div className="flex gap-2">
          <select aria-label="Select technology" className={`h-9 min-w-0 flex-1 rounded-md border px-3 text-sm text-[#1f2328] dark:text-[#e6edf3] ${fieldClassName}`} value={selectedTech} onChange={(e) => addTech(e.target.value)}>
            <option value="">Select technology</option>
            {techOptions.map((tech) => <option key={tech} value={tech} disabled={form.tech_stack.includes(tech)}>{tech}</option>)}
          </select>
          <Button type="button" variant="outline" size="icon" aria-label={addingTech ? "Cancel adding technology" : "Add a new technology"} className="border-[#d1d9e0] dark:border-[#30363d]" onClick={() => setAddingTech((value) => !value)}><Plus className="size-4" /></Button>
          </div>
          {addingTech && <div className="mt-2 flex gap-2"><Input aria-label="New technology name" className={fieldClassName} placeholder="New technology" value={newTech} onChange={(e) => setNewTech(e.target.value)} /><Button type="button" className="bg-[#1f883d] text-white hover:bg-[#1a7f37]" onClick={saveNewTech}>Add</Button></div>}
          <div className="mt-3 flex flex-wrap gap-2">{form.tech_stack.map((tech) => <span key={tech} className="inline-flex items-center gap-1 rounded-full border border-[#1a7f37]/20 bg-[#dafbe1] px-3 py-1 text-sm font-medium text-[#1a7f37] dark:border-[#3fb950]/30 dark:bg-[#0f2419] dark:text-[#3fb950]">{tech}<button type="button" aria-label={`Remove ${tech}`} onClick={() => setField("tech_stack", form.tech_stack.filter((item) => item !== tech))}><X className="size-3" /></button></span>)}</div>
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
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#d1d9e0] p-3 dark:border-[#30363d]">
                <input className="mt-1 accent-[#1a7f37]" type="checkbox" checked={form.is_responsive} onChange={(e) => setField("is_responsive", e.target.checked)} />
                <span><span className="block text-sm font-medium">Responsive project</span><span className="text-xs text-[#656d76] dark:text-[#8b949e]">Optimized for mobile and desktop.</span></span>
              </label>
              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#d1d9e0] p-3 dark:border-[#30363d]">
                <input className="mt-1 accent-[#1a7f37]" type="checkbox" checked={form.is_published} onChange={(e) => setField("is_published", e.target.checked)} />
                <span><span className="block text-sm font-medium">Publish publicly</span><span className="text-xs text-[#656d76] dark:text-[#8b949e]">Show this project on your portfolio.</span></span>
              </label>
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
            <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-[#d1d9e0] bg-[#f6f8fa] p-5 text-center transition hover:border-[#1a7f37] dark:border-[#30363d] dark:bg-[#161b22] dark:hover:border-[#3fb950]">
              <ImagePlus className="size-5 text-[#1a7f37] dark:text-[#3fb950]" />
              <span className="text-sm font-medium">Project Thumbnail</span>
              <span className="text-xs text-[#656d76] dark:text-[#8b949e]">{thumbnail?.name || "Choose JPG, PNG, or WebP"}</span>
              <Input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setThumbnail(e.target.files?.[0] || null)} />
            </label>
            <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-[#d1d9e0] bg-[#f6f8fa] p-5 text-center transition hover:border-[#1a7f37] dark:border-[#30363d] dark:bg-[#161b22] dark:hover:border-[#3fb950]">
              <ImagePlus className="size-5 text-[#1a7f37] dark:text-[#3fb950]" />
              <span className="text-sm font-medium">Project Screenshots</span>
              <span className="text-xs text-[#656d76] dark:text-[#8b949e]">{screenshots.length ? `${screenshots.length} file${screenshots.length === 1 ? "" : "s"} selected` : "Choose one or more images"}</span>
              <Input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => setScreenshots(Array.from(e.target.files || []))} />
            </label>
          </div>
          {form.thumbnail && !thumbnail && <p className="mt-2 text-xs text-[#656d76] dark:text-[#8b949e]">Existing thumbnail will be preserved.</p>}
          {form.screenshots.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{form.screenshots.map((image, index) => <div key={image} className="flex items-center gap-2 rounded-md border border-[#d1d9e0] px-2 py-1 text-xs dark:border-[#30363d]"><span>Screenshot {index + 1}</span><button type="button" aria-label={`Remove screenshot ${index + 1}`} onClick={() => setField("screenshots", form.screenshots.filter((_, i) => i !== index))}><X className="size-3" /></button></div>)}</div>}
        </section>
      </div>
      <DialogFooter className="border-t border-[#d1d9e0] bg-[#f6f8fa] px-5 py-4 dark:border-[#30363d] dark:bg-[#161b22] sm:px-7">
        <DialogClose asChild><Button type="button" variant="outline" className="border-[#d1d9e0] dark:border-[#30363d]" onClick={onCancel}>Cancel</Button></DialogClose>
        <Button type="button" className="bg-[#1f883d] text-white hover:bg-[#1a7f37]" onClick={submit} disabled={saving}>{saving ? "Saving..." : form.id ? "Save Project" : "Add Project"}</Button>
      </DialogFooter>
    </div>
  );
}
