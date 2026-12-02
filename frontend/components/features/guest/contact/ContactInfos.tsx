"use client";

import {
  Mail,
  Phone,
  MessageSquare,
  Clock,
  Github,
  Linkedin,
  Twitter,
  Facebook,
} from "lucide-react";

const ContactInfo = [
  {
    heading: "Email",
    subheading: "jersonjaybonghanoy@gmail.com",
    description: "I usually email you back within an hour.",
    headingIcon: Mail,
    descriptionIcon: MessageSquare,
  },
  {
    heading: "Phone",
    subheading: "+63 991 533 7883",
    description: "I'm available weekdays from 9AM to 6PM",
    headingIcon: Phone,
    descriptionIcon: Clock,
  },
];

const SocialMedia = [
  {
    icon: Linkedin,
    link: "https://www.linkedin.com/in/bonghanoy-jerson-jay-49b205378/",
  },
  { icon: Github, link: "https://github.com/MrKabado" },
  { icon: Twitter, link: "https://x.com/Jay_zen2004" },
  { icon: Facebook, link: "https://www.facebook.com/jersonjay.bonghanoy" },
];

export default function ContactInfos() {
  return (
    <div className="flex flex-col gap-4 w-full">
      {ContactInfo.map(
        (
          {
            headingIcon: Icon,
            descriptionIcon: Icon2,
            heading,
            description,
            subheading,
          },
          i,
        ) => (
          <div
            key={i}
            className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-[#30363d] dark:bg-[#161b22]"
          >
            <h3 className="flex items-center gap-3 text-lg font-medium text-gray-900 dark:text-gray-100">
              <Icon className="inline-block h-9 w-9 rounded-md bg-green-50 p-2 text-green-700 dark:bg-green-950/50 dark:text-green-400" />
              {heading}
            </h3>

            <p className="text-[16px] text-gray-700 dark:text-gray-300">{subheading}</p>

            <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Icon2 className="w-4 inline-block" />
              {description}
            </p>
          </div>
        ),
      )}

      <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-[#30363d] dark:bg-[#161b22]">
        <h1 className="flex items-center gap-3 text-lg font-medium text-gray-900 dark:text-gray-100">
          <MessageSquare className="inline-block h-9 w-9 rounded-md bg-green-50 p-2 text-green-700 dark:bg-green-950/50 dark:text-green-400" />
          Connect with me
        </h1>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-2">
          {SocialMedia.map(({ icon: Icon, link }, i) => (
            <div
              key={i}
              className="group flex cursor-pointer items-center justify-center rounded-lg border border-gray-200 bg-gray-50 py-4 transition-colors duration-150 hover:bg-gray-100 dark:border-[#30363d] dark:bg-[#0d1117] dark:hover:bg-[#21262d]"
              onClick={() => window.open(link)}
            >
              <Icon className="h-7 w-7 rounded-md p-1 text-gray-600 opacity-90 transition-all duration-200 group-hover:text-green-700 dark:text-gray-300 dark:group-hover:text-green-400" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
