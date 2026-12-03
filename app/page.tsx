import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";

export const metadata = {
  title: "Bridge EDU — free peer tutoring, reaching students globally",
};

const steps = [
  {
    title: "Tell us what you’re working on",
    description:
      "Register and take a short math or English assessment to see where a tutor could help.",
  },
  {
    title: "Choose a tutor and a time",
    description:
      "Pick a volunteer who can help with your subject. Book a single session or arrange a regular time to meet.",
  },
  {
    title: "Practice together",
    description:
      "Bring a question to your session. You might work through a fraction problem together, then try one on your own.",
  },
];

const textLink =
  "font-semibold text-[#2448ab] underline decoration-[#4169e1]/50 underline-offset-4 hover:decoration-current";
const sectionHeading =
  "font-serif text-[clamp(2rem,4vw,3.25rem)] font-normal leading-[1.08] tracking-normal text-[#0b1c46]";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#fdfcf9] text-[#303946] [--font-sans:Arial,Helvetica,sans-serif] font-sans">
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-[100rem] items-center gap-7 px-5 py-8 sm:px-8 sm:py-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10 lg:px-12 lg:py-12">
          <div>
            <h1 className="max-w-[19ch] font-serif text-[clamp(2.65rem,5vw,4.25rem)] font-normal leading-[1.02] tracking-normal text-[#0b1c46]">
              Free peer tutoring — reaching students globally
            </h1>
            <p className="mt-5 max-w-[42ch] text-[1.06rem] leading-relaxed">
              Bridge EDU connects students in under-resourced communities with
              trained volunteer tutors for free online help in math and English.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link
                href="/register/student"
                className="inline-flex min-h-12 items-center rounded-sm bg-[#4169e1] px-5 py-2.5 font-semibold text-white hover:bg-[#3057c9]"
              >
                Find tutoring
              </Link>
              <Link href="/for-tutors" className={textLink}>
                Become a tutor
              </Link>
            </div>
          </div>

          <figure>
            <Image
              src="/classroom-ethiopia.jpg"
              alt="Students learning in a classroom in Ethiopia"
              width={1920}
              height={1260}
              sizes="(min-width: 1700px) 840px, (min-width: 1024px) 55vw, 100vw"
              preload
              className="aspect-[17/10] w-full object-cover"
            />
            <figcaption className="mt-2 text-xs leading-relaxed text-[#535a65]">
              A classroom in Ethiopia. Photo by Christiaan Triebert via Wikimedia Commons,{" "}
              <a href="https://creativecommons.org/licenses/by/2.0/" className={textLink}>
                CC BY 2.0
              </a>.
            </figcaption>
          </figure>
        </section>

        <section className="border-y border-[#dedbd3] bg-white" aria-labelledby="first-session">
          <div className="mx-auto grid max-w-[100rem] gap-6 px-5 py-9 sm:px-8 lg:px-12 lg:py-11">
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
              <h2 id="first-session" className={sectionHeading}>
                Your first tutoring session
              </h2>
              <Link href="/how-it-works" className={`inline-block ${textLink}`}>
                See how tutoring works
              </Link>
            </div>
            <ol className="grid border-y border-[#dedbd3] md:grid-cols-3 md:divide-x md:divide-[#dedbd3]">
              {steps.map(({ title, description }) => (
                <li key={title} className="border-b border-[#dedbd3] py-4 last:border-b-0 md:border-b-0 md:px-6 md:first:pl-0 md:last:pr-0">
                  <h3 className="font-serif text-2xl font-normal tracking-normal text-[#0b1c46]">
                    {title}
                  </h3>
                  <p className="mt-1 max-w-[52ch] leading-relaxed">{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="relative isolate overflow-hidden" aria-labelledby="families">
          <Image
            src="/students-reading-ethiopia.jpg"
            alt=""
            fill
            sizes="100vw"
            className="-z-10 object-cover object-[center_42%] opacity-[0.12]"
          />
          <div className="mx-auto grid max-w-[100rem] gap-7 px-5 py-9 sm:px-8 md:grid-cols-[1.2fr_1fr] md:gap-x-12 lg:px-12 lg:py-11">
            <div>
              <h2 id="families" className={sectionHeading}>What families should know</h2>
              <p className="mt-4 max-w-[53ch] leading-relaxed">
                Registration includes guardian consent. Group classes have an
                assigned adult supervisor, and students can report a concern from
                inside a session.
              </p>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
                <Link href="/for-families" className={textLink}>Information for families</Link>
                <Link href="/safety" className={textLink}>Safety and privacy</Link>
              </div>
            </div>
            <div className="border-t border-[#dedbd3] pt-6 md:border-l md:border-t-0 md:pl-8 md:pt-0">
              <h3 className="font-serif text-2xl font-normal tracking-normal text-[#0b1c46]">
                How we track progress
              </h3>
              <p className="mt-3 max-w-[42ch] leading-relaxed">
                The pilot records attendance and compares students’ first and
                later assessments to see what they’ve learned.
              </p>
              <Link href="/impact" className={`mt-4 inline-block ${textLink}`}>
                What the pilot measures
              </Link>
            </div>
            <p className="text-xs leading-relaxed text-[#454d59] md:col-span-2">
              Background photo:{" "}
              <a
                href="https://commons.wikimedia.org/wiki/File:Students_learning_to_read,_Ethiopia_(25856182358).jpg"
                className={textLink}
              >
                Students learning to read, Ethiopia
              </a>
              {" "}by USAID/David Kahrmann, via Wikimedia Commons.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
