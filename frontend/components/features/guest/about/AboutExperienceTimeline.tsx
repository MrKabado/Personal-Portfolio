import { Building2, Circle } from "lucide-react";

const Experience = [
  {
    heading: "Studied (Transferred)",
    where: "University of Cebu - LM",
    when: "Sep. 2023 - Dec. 2023",
  },
  {
    heading: "Studying",
    where: "Cordova Public College",
    when: "Jan. 2024 - Present",
  },
];

export default function AboutExperienceTimeline() {
  return (
    <div className="w-full rounded-md border border-gray-200 bg-white px-4 py-5 shadow-sm dark:border-[#30363d] dark:bg-[#161b22] lg:w-[25%]">
      <div className="flex items-center mb-5 gap-1">
        <Building2 className="w-6 sm:w-8" />
        <h1 className="text-lg sm:text-xl font-semibold dark:text-gray-300">
          Experience
        </h1>
      </div>

      <div className="relative px-4">
        <span className="absolute left-1.5 top-4 bottom-0 w-px bg-gray-300 dark:bg-gray-600" />

        {Experience.map(({ heading, where, when }, i) => (
          <div className="flex items-start gap-2 -mx-3.5" key={i}>
            <Circle className="z-10 h-3 w-3 shrink-0 rounded-full bg-white text-green-700 dark:bg-[#161b22] dark:text-green-400" />
            <div className="flex flex-col gap-2 mb-5">
              <h1 className="font-semibold text-sm sm:text-md dark:text-gray-200">
                {heading}
              </h1>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                {where}
              </p>
              <p className="px-1 py-0.5 text-[10px] w-fit rounded-lg bg-gray-100 shadow-[0_0_1px_gray] dark:bg-[#333333] dark:text-gray-300 dark:shadow-[0_0_1px_gray]">
                {when}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
