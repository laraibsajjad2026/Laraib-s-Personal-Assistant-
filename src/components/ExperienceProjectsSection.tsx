import {useEffect, useState, type MouseEvent} from 'react';
import {ArrowUpRight, Briefcase, X} from 'lucide-react';
import {PROFILE, type ProjectCategory, type ProjectItem} from '../data/profile';
import {ScrollReveal} from './ScrollReveal';

function ProjectImage({project}: {project: ProjectItem}) {
  const [failed, setFailed] = useState(false);

  if (!project.image || failed) {
    return (
      <div className="flex aspect-[4/3] w-full flex-col justify-between bg-gradient-to-br from-[#0B111E] to-[#134E4A] p-5 text-[#F1F5F9]">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#2DD4BF]">
          {project.category}
        </span>
        <span className="text-lg font-semibold leading-snug">{project.title}</span>
      </div>
    );
  }

  return (
    <div className="aspect-[4/3] w-full overflow-hidden bg-[#121A2B]">
      <img
        src={project.image}
        alt={project.imageAlt || project.title}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
      />
    </div>
  );
}

function TiltProjectCard({
  project,
  onSelect,
}: {
  project: ProjectItem;
  onSelect: (project: ProjectItem) => void;
}) {
  const [tilt, setTilt] = useState({rx: 0, ry: 0});

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({rx: -y * 7, ry: x * 7});
  };

  const handleLeave = () => setTilt({rx: 0, ry: 0});

  return (
    <button
      type="button"
      onClick={() => onSelect(project)}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#0F172A]/10 bg-white/80 text-left transition-transform duration-200 ease-out hover:border-[#0D9488]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] dark:border-white/[0.09] dark:bg-[#121A2B] dark:hover:border-[#2DD4BF]/55"
    >
      {project.image && <ProjectImage project={project} />}

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#0F172A]/55 dark:text-[#94A3B8]">
          <span>{project.category}</span>
          <ArrowUpRight
            className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0D9488] dark:group-hover:text-[#2DD4BF]"
            aria-hidden="true"
          />
        </div>

        <h3 className="mt-2.5 text-lg font-semibold leading-snug text-[#0F172A] dark:text-[#F1F5F9]">
          {project.title}
        </h3>
        <p className="mt-1 font-mono text-[11px] text-[#0D9488] dark:text-[#2DD4BF]">
          {project.subtitle}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[#0F172A]/74 dark:text-[#94A3B8]">
          {project.summary}
        </p>

        <p className="mt-auto pt-5 font-mono text-[11px] text-[#0F172A]/58 dark:text-[#94A3B8]">
          {project.tech.join(' · ')}
        </p>
      </div>
    </button>
  );
}

export function ProjectsSection() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const filteredProjects =
    activeCategory === 'All'
      ? PROFILE.projects
      : PROFILE.projects.filter((project) => project.category === activeCategory);

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  return (
    <section
      id="work"
      className="scroll-mt-20 border-b border-[#0F172A]/10 py-20 sm:py-24 dark:border-white/[0.08]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#0D9488] dark:text-[#2DD4BF]">
                03 / Selected Projects
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl dark:text-[#F1F5F9]">
                14 builds across AI, web &amp; systems
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-wrap gap-1.5 rounded-lg border border-[#0F172A]/10 bg-[#0F172A]/4 p-1 dark:border-white/[0.09] dark:bg-[#121A2B]"
            >
              {PROFILE.projectCategories.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 font-mono text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] ${
                      isActive
                        ? 'bg-[#0D9488] font-medium text-white dark:bg-[#2DD4BF] dark:text-[#0B111E]'
                        : 'text-[#0F172A]/72 hover:text-[#0D9488] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <TiltProjectCard
              key={project.id}
              project={project}
              onSelect={setSelectedProject}
            />
          ))}
        </div>
      </div>

      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B111E]/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#0F172A]/15 bg-[#FAF7F2] shadow-2xl dark:border-white/15 dark:bg-[#121A2B]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedProject(null)}
              aria-label="Close project details"
              className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#0F172A]/12 bg-[#FAF7F2]/90 text-[#0F172A] transition-colors hover:border-[#0D9488] dark:border-white/20 dark:bg-[#0B111E]/90 dark:text-[#F1F5F9] dark:hover:border-[#2DD4BF]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            {selectedProject.image && (
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#0B111E]">
                <img
                  src={selectedProject.image}
                  alt={selectedProject.imageAlt || selectedProject.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="p-6 sm:p-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0D9488] dark:text-[#2DD4BF]">
                {selectedProject.category} · {selectedProject.subtitle}
              </p>
              <h3
                id="project-modal-title"
                className="mt-2 text-2xl font-semibold text-[#0F172A] dark:text-[#F1F5F9]"
              >
                {selectedProject.title}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[#0F172A]/80 sm:text-base dark:text-[#CBD5E1]">
                {selectedProject.details}
              </p>

              <div className="mt-6 border-t border-[#0F172A]/10 pt-5 dark:border-white/10">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#0F172A]/55 dark:text-[#94A3B8]">
                  Technologies
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {selectedProject.tech.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-[#0F172A]/12 bg-white px-2.5 py-1 font-mono text-[11px] text-[#0F172A] dark:border-white/12 dark:bg-[#0B111E] dark:text-[#E2E8F0]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function ExperienceSection() {
  return (
    <section
      id="experience"
      className="scroll-mt-20 border-b border-[#0F172A]/10 py-20 sm:py-24 dark:border-white/[0.08]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ScrollReveal>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#0D9488] dark:text-[#2DD4BF]">
            04 / Experience
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl dark:text-[#F1F5F9]">
            Internships, campus roles &amp; impact
          </h2>
        </ScrollReveal>

        <div className="mt-10 divide-y divide-[#0F172A]/10 rounded-xl border border-[#0F172A]/10 bg-white/75 dark:divide-white/[0.08] dark:border-white/[0.09] dark:bg-[#121A2B]">
          {PROFILE.experience.map((item) => (
            <div
              key={`${item.role}-${item.organization}`}
              className="grid grid-cols-1 gap-3 p-6 transition-colors hover:bg-[#0F172A]/[0.02] md:grid-cols-12 md:items-start dark:hover:bg-white/[0.02]"
            >
              <div className="md:col-span-3">
                <p className="font-mono text-xs tabular-nums text-[#0F172A]/62 dark:text-[#94A3B8]">
                  {item.period}
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#0D9488] dark:text-[#2DD4BF]">
                  <Briefcase className="h-3 w-3" aria-hidden="true" />
                  {item.type}
                </p>
              </div>
              <div className="md:col-span-9">
                <h3 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  {item.role}
                </h3>
                <p className="mt-0.5 text-sm font-medium text-[#6366F1] dark:text-[#818CF8]">
                  {item.organization}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-[#0F172A]/74 dark:text-[#94A3B8]">
                  {item.summary}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
