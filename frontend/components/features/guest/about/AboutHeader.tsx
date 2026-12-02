import Image from "next/image";
import { Images } from "@/assets/Images";

export default function AboutHeader() {
  return (
          <div>
            <div className="relative h-40 overflow-hidden rounded-2xl sm:h-52 md:h-60">
              <video
                aria-hidden="true"
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                poster={Images.BackgroundImage.src}
                className="absolute inset-0 size-full object-cover"
              >
                <source src="/videos/about-coding.mp4" type="video/mp4" />
              </video>
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-black/35 via-transparent to-green-950/20" />
            </div>
            <div className="relative z-10 ml-4 -mt-16 flex flex-col items-center gap-2 text-center md:ml-10 md:-mt-20 md:flex-row md:items-end md:text-left">
              <div className="rounded-full border-2 border-[#334155] bg-white p-1 shadow-md shadow-black/15">
                <Image
                  src={Images.Profile}
                  alt="Profile Picture"
                  className="w-28 sm:w-32 md:w-40 rounded-full"
                />
              </div>
              <div className="md:mx-4 md:mb-4">
                <h1 className="text-lg sm:text-xl md:text-2xl font-semibold text-gray-800 dark:text-gray-300">
                  Jerson Jay Bonghanoy
                </h1>
                <p className="text-gray-600 text-sm sm:text-md italic dark:text-gray-400">
                  Aspiring Web Developer
                </p>
              </div>
            </div>
          </div>
  )
}