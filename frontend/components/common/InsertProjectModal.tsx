"use client";

import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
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

  const sectionTitle = (title: string) =>
    <h3 className="mt-4 border-b pb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">{title}</h3>;

  return (
    <>
      <DialogHeader>
        <DialogTitle>{form.id ? "Edit Project" : "Add New Project"}</DialogTitle>
        <DialogDescription>Fields marked with * are required.</DialogDescription>
      </DialogHeader>
      <div className="max-h-[70vh] overflow-y-auto pr-2">
        {sectionTitle("Basic Information")}
        <div className="mt-3 grid gap-3">
          <Label htmlFor="project-name">Project Name *</Label>
          <Input id="project-name" value={form.name} onChange={(e) => setField("name", e.target.value)} />
          <Label htmlFor="project-subtitle">Subtitle</Label>
          <Input id="project-subtitle" value={form.subtitle} onChange={(e) => setField("subtitle", e.target.value)} />
          <Label htmlFor="project-short-description">Short Description *</Label>
          <textarea id="project-short-description" className="min-h-20 rounded-md border bg-background px-3 py-2 text-sm" value={form.short_description} onChange={(e) => setField("short_description", e.target.value)} />
        </div>

        {sectionTitle("Project Overview")}
        <Label htmlFor="project-overview" className="sr-only">Project Overview</Label>
        <textarea id="project-overview" rows={6} placeholder="Describe the project, its purpose, and the problem it solves..." className="mt-3 min-h-28 w-full resize-y rounded-md border bg-background px-3 py-2 text-sm leading-6" value={form.overview} onChange={(e) => setField("overview", e.target.value)} />

        {sectionTitle("Key Features")}
        <div className="mt-3 space-y-3">
          {form.features.map((feature, index) => (
            <div key={index} className="grid gap-2 rounded-md border p-3">
              <div className="flex items-center justify-between"><Label>Feature {index + 1} *</Label><Button type="button" variant="ghost" size="icon" aria-label={`Remove feature ${index + 1}`} onClick={() => setField("features", form.features.filter((_, i) => i !== index))}><X className="size-4" /></Button></div>
              <Input placeholder="Feature title" value={feature.title} onChange={(e) => setField("features", form.features.map((item, i) => i === index ? { ...item, title: e.target.value } : item))} />
              <textarea placeholder="Feature description" className="min-h-16 rounded-md border bg-background px-3 py-2 text-sm" value={feature.description} onChange={(e) => setField("features", form.features.map((item, i) => i === index ? { ...item, description: e.target.value } : item))} />
            </div>
          ))}
          <Button type="button" variant="outline" onClick={() => setField("features", [...form.features, { title: "", description: "" }])}><Plus className="mr-2 size-4" />Add Feature</Button>
        </div>

        {sectionTitle("Technology Stack")}
        <div className="mt-3 flex gap-2">
          <select className="h-9 flex-1 rounded-md border bg-background px-3 text-sm" value={selectedTech} onChange={(e) => addTech(e.target.value)}>
            <option value="">Select technology</option>
            {techOptions.map((tech) => <option key={tech} value={tech} disabled={form.tech_stack.includes(tech)}>{tech}</option>)}
          </select>
          <Button type="button" variant="outline" size="icon" onClick={() => setAddingTech((value) => !value)}><Plus className="size-4" /></Button>
        </div>
        {addingTech && <div className="mt-2 flex gap-2"><Input placeholder="New technology" value={newTech} onChange={(e) => setNewTech(e.target.value)} /><Button type="button" onClick={saveNewTech}>Add</Button></div>}
        <div className="mt-2 flex flex-wrap gap-2">{form.tech_stack.map((tech) => <span key={tech} className="flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-sm">{tech}<button type="button" aria-label={`Remove ${tech}`} onClick={() => setField("tech_stack", form.tech_stack.filter((item) => item !== tech))}><X className="size-3" /></button></span>)}</div>

        {sectionTitle("Project Details")}
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div><Label>Project Type</Label><select className="mt-1 h-9 w-full rounded-md border bg-background px-3 text-sm" value={form.project_type} onChange={(e) => setField("project_type", e.target.value)}>{["Personal Project","Academic Project","Mini Capstone","Capstone Project","Client Project","Group Project","Other"].map((item) => <option key={item}>{item}</option>)}</select></div>
          <div><Label>Year</Label><Input type="number" min="1980" max="2100" value={form.year} onChange={(e) => setField("year", e.target.value)} /></div>
          <div><Label>Status</Label><select className="mt-1 h-9 w-full rounded-md border bg-background px-3 text-sm" value={form.status} onChange={(e) => setField("status", e.target.value)}>{["Completed","In Development","Ongoing","On Hold","Archived"].map((item) => <option key={item}>{item}</option>)}</select></div>
          <div><Label>Deployment</Label><select className="mt-1 h-9 w-full rounded-md border bg-background px-3 text-sm" value={form.deployment} onChange={(e) => setField("deployment", e.target.value)}>{["Live / Deployed","Source Code Only","Local Demonstration Only","In Development","Unavailable"].map((item) => <option key={item}>{item}</option>)}</select></div>
        </div>

        {sectionTitle("Deployment Information")}
        <div className="mt-3 grid gap-3">
          <Label htmlFor="live-url">Primary Live Website URL {form.deployment === "Live / Deployed" ? "*" : "(optional)"}</Label>
          <Input id="live-url" type="url" value={form.live_url} onChange={(e) => setField("live_url", e.target.value)} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_responsive} onChange={(e) => setField("is_responsive", e.target.checked)} />Responsive project</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_published} onChange={(e) => setField("is_published", e.target.checked)} />Published publicly</label>
        </div>

        {sectionTitle("Additional Links")}
        <div className="mt-3 space-y-3">
          {form.links.map((link, index) => (
            <div key={index} className="grid gap-2 rounded-md border p-3 sm:grid-cols-[1fr_2fr_auto]">
              <Input placeholder="Label" value={link.label} onChange={(e) => setField("links", form.links.map((item, i) => i === index ? { ...item, label: e.target.value } : item))} />
              <Input type="url" placeholder="https://..." value={link.url} onChange={(e) => setField("links", form.links.map((item, i) => i === index ? { ...item, url: e.target.value } : item))} />
              <Button type="button" variant="ghost" size="icon" aria-label={`Remove link ${index + 1}`} onClick={() => setField("links", form.links.filter((_, i) => i !== index))}><X className="size-4" /></Button>
            </div>
          ))}
          <Button type="button" variant="outline" onClick={() => setField("links", [...form.links, { label: "", url: "" }])}><Plus className="mr-2 size-4" />Add Link</Button>
        </div>

        {sectionTitle("Images and Screenshots")}
        <div className="mt-3 grid gap-3">
          <Label>Project Thumbnail</Label>
          <Input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setThumbnail(e.target.files?.[0] || null)} />
          {form.thumbnail && !thumbnail && <p className="text-xs text-muted-foreground">Existing thumbnail will be preserved.</p>}
          <Label>Screenshots</Label>
          <Input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => setScreenshots(Array.from(e.target.files || []))} />
          {form.screenshots.length > 0 && <div className="flex flex-wrap gap-2">{form.screenshots.map((image, index) => <div key={image} className="flex items-center gap-2 rounded-md border px-2 py-1 text-xs"><span>Screenshot {index + 1}</span><button type="button" aria-label={`Remove screenshot ${index + 1}`} onClick={() => setField("screenshots", form.screenshots.filter((_, i) => i !== index))}><X className="size-3" /></button></div>)}</div>}
        </div>
      </div>
      <DialogFooter>
        <DialogClose asChild><Button type="button" variant="outline" onClick={onCancel}>Cancel</Button></DialogClose>
        <Button type="button" onClick={submit} disabled={saving}>{saving ? "Saving..." : form.id ? "Save Project" : "Add Project"}</Button>
      </DialogFooter>
    </>
  );
}
