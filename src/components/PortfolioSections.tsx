import { ArrowUp, ArrowUpRight, FileText } from 'lucide-react';
import { RESUME } from '../data/resume';
import { MountainMark } from './MountainMark';

interface PortfolioSectionsProps {
  onBackToTop: () => void;
}

export function PortfolioSections({ onBackToTop }: PortfolioSectionsProps) {
  return (
    <div className="portfolio-surface w-full">
      <div className="mx-auto max-w-[1080px] px-6 sm:px-10 md:px-14">
        {/* Identity Band */}
        <header className="pt-28 pb-16 sm:pt-36 sm:pb-20 border-b hairline">
          <h2
            className="font-display font-medium tracking-tight text-[#14182a]"
            style={{ fontSize: 'clamp(2.75rem, 6vw, 4.5rem)', lineHeight: 1.04, textWrap: 'balance' }}
          >
            {RESUME.name}
          </h2>
          <p className="mt-4 text-[16px] sm:text-[17px] leading-relaxed text-[#3b445e]">
            Bachelor of Engineering in Information Science &amp; Engineering
            <span aria-hidden="true" className="mx-2 text-[#515b75]">·</span>
            SJB Institute of Technology, Bengaluru
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 text-[14px] text-[#14182a]">
            <a
              href={`tel:${RESUME.phone.replace(/\s+/g, '')}`}
              className="tabular-nums underline-offset-4 hover:underline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#14182a] whitespace-nowrap"
            >
              {RESUME.phone}
            </a>
            <span aria-hidden="true" className="text-[#515b75]">·</span>
            <a
              href={`mailto:${RESUME.email}`}
              className="underline-offset-4 hover:underline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#14182a] whitespace-nowrap"
            >
              {RESUME.email}
            </a>
            <span aria-hidden="true" className="text-[#515b75]">·</span>
            <a
              href={RESUME.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 underline-offset-4 hover:underline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#14182a] whitespace-nowrap"
            >
              LinkedIn
              <ArrowUpRight className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
            </a>
            <span aria-hidden="true" className="text-[#515b75]">·</span>
            <a
              href={RESUME.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 underline-offset-4 hover:underline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#14182a] whitespace-nowrap"
            >
              GitHub
              <ArrowUpRight className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
            </a>
            <span aria-hidden="true" className="text-[#515b75]">·</span>
            <a
              href={RESUME.resumePdf}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#14182a] whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
              Resume PDF
            </a>
          </div>
        </header>

        {/* Projects */}
        <section id="projects" className="py-20 sm:py-24 border-b hairline scroll-mt-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10">
            <div className="md:col-span-3">
              <h2 className="font-display text-[28px] sm:text-[32px] font-medium leading-tight text-[#14182a]">
                Projects
              </h2>
            </div>
            <div className="md:col-span-9 divide-y divide-[rgba(20,24,42,0.12)]">
              {RESUME.projects.map((project, idx) => (
                <article
                  key={project.title}
                  className={idx === 0 ? 'pb-10' : idx === RESUME.projects.length - 1 ? 'pt-10' : 'py-10'}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-4">
                    <h3 className="font-display text-[26px] sm:text-[30px] font-medium leading-snug text-[#14182a]">
                      <span className="mr-3 text-[15px] font-nav font-normal tabular-nums text-[#515b75]">
                        {project.index}.
                      </span>
                      {project.title}
                    </h3>
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[13px] font-medium text-[#14182a] underline-offset-4 hover:underline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#14182a] whitespace-nowrap shrink-0"
                    >
                      GitHub
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
                    </a>
                  </div>
                  <ul className="mt-4 space-y-2.5 max-w-[65ch] text-[15px] leading-[1.68] text-[#3b445e]">
                    {project.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Technical Skills */}
        <section id="skills" className="py-20 sm:py-24 border-b hairline scroll-mt-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10">
            <div className="md:col-span-3">
              <h2 className="font-display text-[28px] sm:text-[32px] font-medium leading-tight text-[#14182a]">
                Technical Skills
              </h2>
            </div>
            <dl className="md:col-span-9 divide-y divide-[rgba(20,24,42,0.12)]">
              {RESUME.skills.map((group, idx) => (
                <div
                  key={group.category}
                  className={`grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 ${
                    idx === 0 ? 'pb-5' : idx === RESUME.skills.length - 1 ? 'pt-5' : 'py-5'
                  }`}
                >
                  <dt className="sm:col-span-4 text-[14px] font-medium text-[#14182a]">
                    {group.category}
                  </dt>
                  <dd className="sm:col-span-8 text-[15px] leading-relaxed text-[#3b445e]">
                    {group.items}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Education */}
        <section id="education" className="py-20 sm:py-24 border-b hairline scroll-mt-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10">
            <div className="md:col-span-3">
              <h2 className="font-display text-[28px] sm:text-[32px] font-medium leading-tight text-[#14182a]">
                Education
              </h2>
            </div>
            <div className="md:col-span-9 divide-y divide-[rgba(20,24,42,0.12)]">
              {RESUME.education.map((edu, idx) => (
                <div
                  key={edu.institution}
                  className={
                    idx === 0
                      ? 'pb-8'
                      : idx === RESUME.education.length - 1
                        ? 'pt-8'
                        : 'py-8'
                  }
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <h3 className="font-display text-[24px] sm:text-[26px] font-medium leading-snug text-[#14182a]">
                      {edu.institution}
                    </h3>
                    <span className="text-[13px] tabular-nums text-[#515b75] whitespace-nowrap">
                      {edu.period}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[15px] text-[#14182a]">
                    {edu.degree}
                    <span aria-hidden="true" className="mx-2 text-[#515b75]">·</span>
                    <span className="text-[#3b445e]">{edu.location}</span>
                  </p>
                  <p className="mt-2 text-[14px] tabular-nums text-[#3b445e]">{edu.score}</p>
                  {edu.coursework && (
                    <p className="mt-3 max-w-[65ch] text-[14px] leading-relaxed text-[#515b75]">
                      Relevant coursework: {edu.coursework}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Achievements */}
        <section id="achievements" className="py-20 sm:py-24 border-b hairline scroll-mt-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10">
            <div className="md:col-span-3">
              <h2 className="font-display text-[28px] sm:text-[32px] font-medium leading-tight text-[#14182a]">
                Achievements
              </h2>
            </div>
            <div className="md:col-span-9 divide-y divide-[rgba(20,24,42,0.12)]">
              {RESUME.achievements.map((item, idx) => (
                <div
                  key={item.title}
                  className={
                    idx === 0
                      ? 'pb-6'
                      : idx === RESUME.achievements.length - 1
                        ? 'pt-6'
                        : 'py-6'
                  }
                >
                  <h3 className="font-display text-[23px] sm:text-[25px] font-medium leading-snug text-[#14182a]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 max-w-[65ch] text-[15px] leading-relaxed text-[#3b445e]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Certifications */}
        <section id="certifications" className="py-20 sm:py-24 border-b hairline scroll-mt-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10">
            <div className="md:col-span-3">
              <h2 className="font-display text-[28px] sm:text-[32px] font-medium leading-tight text-[#14182a]">
                Certifications
              </h2>
            </div>
            <ul className="md:col-span-9 divide-y divide-[rgba(20,24,42,0.12)]">
              {RESUME.certifications.map((cert, idx) => (
                <li
                  key={cert.name}
                  className={`flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 ${
                    idx === 0
                      ? 'pb-5'
                      : idx === RESUME.certifications.length - 1
                        ? 'pt-5'
                        : 'py-5'
                  }`}
                >
                  <span className="text-[16px] text-[#14182a]">{cert.name}</span>
                  <span className="text-[13px] text-[#515b75] whitespace-nowrap">
                    {cert.issuer}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Contact & Footer */}
        <footer id="contact" className="py-16 sm:py-20 scroll-mt-12">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-8">
            <div>
              <div className="flex items-center gap-3 text-[#14182a]">
                <MountainMark className="w-8 h-auto" />
                <span className="font-display text-[24px] font-medium leading-none">
                  {RESUME.name}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-[#3b445e]">
                <a
                  href={`tel:${RESUME.phone.replace(/\s+/g, '')}`}
                  className="tabular-nums hover:text-[#14182a] underline-offset-4 hover:underline whitespace-nowrap"
                >
                  {RESUME.phone}
                </a>
                <span aria-hidden="true" className="text-[#515b75]">·</span>
                <a
                  href={`mailto:${RESUME.email}`}
                  className="hover:text-[#14182a] underline-offset-4 hover:underline whitespace-nowrap"
                >
                  {RESUME.email}
                </a>
                <span aria-hidden="true" className="text-[#515b75]">·</span>
                <a
                  href={RESUME.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#14182a] underline-offset-4 hover:underline whitespace-nowrap"
                >
                  LinkedIn
                </a>
                <span aria-hidden="true" className="text-[#515b75]">·</span>
                <a
                  href={RESUME.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#14182a] underline-offset-4 hover:underline whitespace-nowrap"
                >
                  GitHub
                </a>
                <span aria-hidden="true" className="text-[#515b75]">·</span>
                <a
                  href={RESUME.resumePdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#14182a] underline-offset-4 hover:underline whitespace-nowrap"
                >
                  Resume PDF
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={onBackToTop}
              className="inline-flex items-center gap-2 self-start sm:self-center py-2 px-4 text-[13px] font-medium text-[#14182a] border border-[rgba(20,24,42,0.22)] rounded-sm hover:bg-[rgba(20,24,42,0.05)] transition-colors duration-150 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#14182a] whitespace-nowrap cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              Back to top
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
