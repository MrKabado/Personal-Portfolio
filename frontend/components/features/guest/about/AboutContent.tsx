import {
  BriefcaseBusiness,
  LucideIcon,
  Linkedin,
  Facebook,
  Github,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import { JSX } from "react";

type ListSectionProps<T> = {
  title: string;
  items: T[];
  renderItem: (item: T, idx: number) => JSX.Element;
};

function ListSection<T>({ title, items, renderItem }: ListSectionProps<T>) {
  return (
    <div>
      <h1 className="text-lg font-semibold text-gray-700 mb-2 dark:text-gray-300">
        {title}
      </h1>
      <ul className="flex flex-col gap-3">{items.map(renderItem)}</ul>
    </div>
  );
}

type SocialType = {
  name: string;
  icon: LucideIcon;
  link?: string;
};

type ContactType = {
  name: string;
  icon: LucideIcon;
  link?: string;
};

const Socials: SocialType[] = [
  {
    name: "LinkedIn",
    icon: Linkedin,
    link: "https://www.linkedin.com/in/bonghanoy-jerson-jay-49b205378/",
  },
  { name: "Github", icon: Github, link: "https://github.com/MrKabado" },
  {
    name: "Facebook",
    icon: Facebook,
    link: "https://www.facebook.com/jersonjay.bonghanoy",
  },
];

const Contacts: ContactType[] = [
  { name: "jersonjaybonghanoy@gmail.com", icon: Mail },
  { name: "+63 991 533 7883", icon: Phone },
  { name: "Cebu, Philippines", icon: MapPin },
];

const Achievements: string[] = [
  "With Honors – Senior High School (MSHS, 2023)",
  "Creative Web Design - TESDA Certification (2025)",
  "Programming (JAVA) NCIII - TESDA Certification (2024)",
];

export default function AboutContent() {
  return (
    <div className="w-full rounded-md border border-gray-200 bg-white p-4 shadow-sm dark:border-[#30363d] dark:bg-[#161b22] sm:w-full sm:p-5 lg:w-[75%]">
      <div className="flex items-center mb-5 gap-1 dark:text-gray-300">
        <BriefcaseBusiness className="w-6 sm:w-8" />
        <h1 className="text-lg sm:text-xl font-semibold">About</h1>
      </div>

      <p className="text-sm sm:text-base text-justify dark:text-gray-300">
        Hi there, I’m
        <span className="border border-gray-200 mx-2 text-xs p-1 rounded-md dark:bg-[#333333] dark:border-gray-600 dark:text-gray-300">
          Jerson Jay Bonghanoy
        </span>
        , an Information Technology student and aspiring software developer
        passionate about building practical and reliable systems.
        <br />
        <br />
        I focus on developing clean and functional web applications using modern
        technologies. I’ve worked on projects involving JavaScript, React,
        Express, and MongoDB, including systems for managing items, debts, and
        ordering processes. I also explore hardware integration using Arduino.
        My goal in every project is simple — make the system easy to use,
        efficient, and understandable.
        <br />
        <br />
        As I continue studying and improving my skills, I offer programming
        services such as debugging, optimizing code, and creating custom
        solutions. I enjoy solving real problems through code and helping turn
        ideas into working software. Outside of coding, I’m also into cycling,
        which keeps me disciplined and consistent — the same mindset I bring
        into development.
        <br />
        <br />
        Currently, I’m focused on strengthening my full-stack development skills
        and building projects that prepare me for real-world software
        engineering work while working toward financial stability and supporting
        my family.
      </p>

      <div className="my-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {/* Socials */}
        <ListSection
          title="Socials"
          items={Socials}
          renderItem={({ icon: Icon, name, link }, i) => (
            <li
              key={i}
              className="text-sm flex gap-2 items-center cursor-pointer hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300"
              onClick={() =>
                link && window.open(link, "_blank", "noopener,noreferrer")
              }
            >
              <Icon className="w-4 h-4" />
              {name}
            </li>
          )}
        />

        {/* Contacts */}
        <ListSection
          title="Contacts"
          items={Contacts}
          renderItem={({ icon: Icon, name }, i) => (
            <li
              key={i}
              className="text-sm flex gap-2 items-center cursor-pointer hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300"
            >
              <Icon className="w-4 h-4" />
              {name}
            </li>
          )}
        />

        {/* Achievements */}
        <ListSection
          title="Achievements"
          items={Achievements}
          renderItem={(achieve, i) => (
            <li
              key={i}
              className="text-sm flex gap-2 items-center cursor-pointer hover:text-gray-600 dark:text-gray-400"
            >
              {achieve}
            </li>
          )}
        />
      </div>

      <a
        download
        className="mt-2 w-full cursor-pointer rounded-md bg-gray-900 px-3 py-2 text-gray-100 hover:bg-gray-800 dark:border dark:border-green-800 dark:bg-green-950/40 dark:text-green-300 dark:hover:bg-green-950/70 sm:w-auto"
        href="/Jerson_Jay_CV.pdf"
      >
        Download Resume
      </a>
    </div>
  );
}
