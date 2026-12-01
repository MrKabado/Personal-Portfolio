"use client"

import { Code, ChevronDown, ChevronUp } from "lucide-react"
import { useState } from "react";

  const frontend = [
    "React",
    "Next.js",
    "TypeScript",
    "Tailwind CSS",
    "Javascript",
    "HTML5",
    "CSS3",
    "ShadCN",
  ];
  const backend = ["Express.js", "REST", "Laravel"];
  const authentication = ["JWT", "Laravel Sanctum"];
  const database = ["MongoDB", "MySQL", "Neon"];
  const cloudHosting = ["Vercel", "Render", "Docker"];
  const developerTools = ["Github", "Postman", "Figma", "VS Code", "Git"];

export default function AboutTechStacks() {
  const [moreTechStacks, setMoreTechStacks] = useState(false);
  
  return (
          <div className="w-full rounded-md border border-gray-200 bg-white p-4 shadow-sm dark:border-[#30363d] dark:bg-[#161b22] sm:p-5">
        <div className="flex flex-row items-center gap-2 mb-5">
          <Code className="w-5" />
          <h1 className="font-semibold text-lg sm:text-[22px] dark:text-gray-200">
            Tech Stacks
          </h1>
        </div>

        {[
          { title: "Frontend", data: frontend },
          { title: "Backend", data: backend },
          { title: "Authentication & Security", data: authentication },
        ].map((section, idx) => (
          <div key={idx} className="flex flex-col gap-3 mb-4">
            <h1 className="font-semibold text-gray-800 dark:text-gray-300">
              {section.title}
            </h1>
            <div className="flex flex-wrap gap-2">
              {section.data.map((tech, i) => (
                <p
                  key={i}
                  className="rounded-md border border-gray-200 bg-gray-100 px-2 py-1 text-xs text-gray-800 sm:text-[13px] dark:border-[#30363d] dark:bg-[#21262d] dark:text-gray-200"
                >
                  {tech}
                </p>
              ))}
            </div>
          </div>
        ))}

        {moreTechStacks && (
          <>
            {[
              { title: "Database", data: database },
              { title: "Cloud & Hosting", data: cloudHosting },
              { title: "Developer Tools", data: developerTools },
            ].map((section, idx) => (
              <div key={idx} className="flex flex-col gap-3 mb-4">
                <h1 className="font-semibold text-gray-800 dark:text-gray-300">
                  {section.title}
                </h1>
                <div className="flex flex-wrap gap-2">
                  {section.data.map((tech, i) => (
                    <p
                      key={i}
                      className="rounded-md border border-gray-200 bg-gray-100 px-2 py-1 text-xs text-gray-800 sm:text-[13px] dark:border-[#30363d] dark:bg-[#21262d] dark:text-gray-200"
                    >
                      {tech}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}

        <button
          className="flex font-semibold text-gray-800 justify-center items-center gap-1 text-[14px] 
          border border-gray-200 bg-gray-50 py-1 px-3 rounded-md hover:bg-gray-100 mt-7 cursor-pointer mx-auto dark:bg-[#21262d] dark:border-[#30363d] dark:text-gray-200 dark:hover:bg-[#30363d]"
          onClick={() => setMoreTechStacks(!moreTechStacks)}
        >
          {moreTechStacks ? "Show Less" : "Show More"}
          {moreTechStacks ? (
            <ChevronUp className="w-4" />
          ) : (
            <ChevronDown className="w-4" />
          )}
        </button>
      </div>
  )
}