"use client";

import { useState } from "react";
import ProjectCard from "./ProjectCard";
import Link from "next/link";
import { ArrowRight, Search, FolderKanban } from "lucide-react";
import { useContext } from "react";
import { DataContext } from "@/context/DataContext";
import SkeletonLoadingHolder from "@/components/common/ProjectSkeletonLoading";
import type { PublicProject } from "./ProjectCard";

type Props = {
  limit: boolean;
  isAdmin: boolean;
  isHome: boolean;
  onEdit?: (project: PublicProject) => void;
  onDelete?: (project: PublicProject) => Promise<boolean>;
};

export default function ProjectHolder({ limit, isAdmin, isHome, onEdit, onDelete }: Props) {
  const [searchProject, setSearchProject] = useState<string>("");
  const context = useContext(DataContext);
  if (!context) return null;

  const { projects } = context;

  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      project.title.toLowerCase().includes(searchProject.toLowerCase()) ||
      project.description.toLowerCase().includes(searchProject.toLowerCase());

    return matchesSearch;
  });

  return (
    <div className="mt-10">
      {isHome && (
        <div className="mb-10 mt-16 md:mt-32 lg:mt-40">
          <div className="flex items-start gap-4 sm:gap-5">
            <div className="min-w-0 flex-1">
              <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-green-700 dark:text-green-400">
                Selected work
              </p>
              <h2 className="text-left text-2xl font-bold leading-tight tracking-tight text-gray-900 dark:text-gray-100 sm:text-3xl md:text-4xl">
                Recent Projects I’ve Built
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-gray-600 dark:text-gray-300 sm:text-base">
                A selection of projects where I bring ideas to life through thoughtful design and practical development.
              </p>
            </div>
          </div>
        </div>
      )}

      {context.loading && projects.length === 0 ? (
        <SkeletonLoadingHolder />
      ) : projects.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#d1d9e0] bg-white px-6 py-14 text-center dark:border-[#30363d] dark:bg-[#161b22]">
          <FolderKanban className="mx-auto size-9 text-[#8c959f] dark:text-[#6e7681]" />
          <h2 className="mt-4 text-base font-semibold dark:text-[#e6edf3]">
            {isAdmin ? "No projects yet" : "No projects to show"}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#656d76] dark:text-[#8b949e]">
            {isAdmin ? "Add a project to start building your public portfolio." : "Check back soon for portfolio updates."}
          </p>
        </div>
      ) : (
        <>
          <h1
            className={`font-medium text-base md:text-lg mt-10 dark:text-gray-100 ${
              limit ? "hidden" : "block"
            }`}
          >
            All Projects
          </h1>

          {!limit && (
            <div className="w-full my-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search projects..."
                  className="h-9 w-full rounded-md border border-[#d1d9e0] bg-white pl-10 pr-4 text-sm outline-none transition focus:border-[#0969da] focus:ring-2 focus:ring-[#0969da]/20 dark:border-[#30363d] dark:bg-[#0d1117] dark:focus:border-[#1f6feb]"
                  value={searchProject}
                  onChange={(e) => setSearchProject(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mt-8 mb-6 gap-5 md:gap-6 items-stretch">
            {(!limit ? filteredProjects : filteredProjects.slice(0, 3)).map(
              (project) => (
                <div key={project.id} className="h-full flex">
                  <ProjectCard
                    project={project}
                    isAdmin={isAdmin}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                </div>
              ),
            )}
          </div>

          {filteredProjects.length === 0 && (
            <div className="rounded-lg border border-dashed border-[#d1d9e0] px-6 py-10 text-center dark:border-[#30363d]">
              <p className="text-sm font-medium dark:text-[#e6edf3]">No projects match “{searchProject}”</p>
              <button type="button" onClick={() => setSearchProject("")} className="mt-2 text-sm text-[#0969da] hover:underline dark:text-[#58a6ff]">Clear search</button>
            </div>
          )}

          <Link
            href={"/projects"}
            className={`flex items-center justify-center md:justify-start text-gray-800 gap-1 ${
              !limit ? "hidden" : "flex"
            }`}
          >
            <h1 className="text-sm md:text-md font-semibold dark:text-gray-200">
              See all projects
            </h1>
            <ArrowRight className="w-5 dark:text-gray-200" />
          </Link>
        </>
      )}
    </div>
  );
}
