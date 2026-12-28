import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import {
  PROJECT_CATEGORIES,
  PROJECTS,
  ProjectCategory,
  ProjectItem,
} from '../data/siteData';
import { SafeImage } from './SafeImage';
import { ParallaxImage } from './ParallaxImage';
import { Reveal } from './Reveal';

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PROJECTS.filter((project) => {
      const matchesCat =
        activeCategory === 'All' || project.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.buildingType.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q) ||
        project.summary.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, searchQuery]);

  const showFeaturedLayout =
    activeCategory === 'All' &&
    searchQuery.trim() === '' &&
    filteredProjects.length >= 2;

  const featured = showFeaturedLayout ? filteredProjects[0] : null;
  const remaining = showFeaturedLayout
    ? filteredProjects.slice(1)
    : filteredProjects;

  return (
    <section id="projects" className="py-20 lg:py-24 bg-white border-b border-[#DCE2EE]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#DCE2EE]">
            <div>
              <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#0E7AA6] mb-2.5">
                Capabilities in Practice
              </p>
              <h2
                className="font-bold text-[#1F2340] leading-[1.1] tracking-[-0.02em]"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                Elevator &amp; Shaft Work
              </h2>
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                className="w-4 h-4 text-[#717A94] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                enterKeyHint="search"
                autoComplete="off"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search scope or building type..."
                aria-label="Search work examples"
                className="w-full min-h-[44px] pl-10 pr-10 text-base sm:text-sm bg-[#F6F8FC] text-[#1F2340] placeholder:text-[#717A94] border border-[#CBD4E4] focus:border-[#0E7AA6] focus:outline-none focus:ring-2 focus:ring-[#0E7AA6]/15 rounded-[4px] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 inline-flex items-center justify-center text-[#717A94] hover:text-[#1F2340] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="mt-5 mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter work by discipline"
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1"
            >
              {PROJECT_CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={`min-h-[44px] px-4 text-xs sm:text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer rounded-[4px] btn-tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7AA6] ${
                      isActive
                        ? 'bg-[#1F2340] text-[#E4B329]'
                        : 'text-[#4A5168] hover:text-[#1F2340] hover:bg-[#E8F6FC]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <p className="text-xs font-medium text-[#5F6882] tabular-nums shrink-0">
              {filteredProjects.length} of {PROJECTS.length} shown
            </p>
          </div>
        </Reveal>

        {filteredProjects.length === 0 ? (
          <div className="py-16 px-6 text-center bg-[#F6F8FC] border border-[#DCE2EE] rounded-[4px]">
            <p className="text-base font-semibold text-[#1F2340]">
              No work examples match &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="mt-2 text-sm text-[#4A5168]">
              Try searching a discipline such as steel, retrofit, alignment, or maintenance.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
              className="mt-6 min-h-[44px] px-5 text-sm font-semibold text-[#1F2340] bg-[#E4B329] hover:bg-[#CFA01B] rounded-[4px] cursor-pointer btn-tactile"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div key={`${activeCategory}-${searchQuery}`} className="panel-enter space-y-8">
            {featured && (
              <button
                type="button"
                onClick={() => onSelectProject(featured)}
                className="group w-full text-left grid grid-cols-1 lg:grid-cols-12 items-stretch bg-[#F6F8FC] border border-[#DCE2EE] hover:border-[#0E7AA6] rounded-[4px] overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-[var(--shadow-card)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7AA6]"
              >
                <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[340px] bg-[#1F2340] overflow-hidden">
                  <ParallaxImage
                    src={featured.image}
                    alt={featured.imageAlt}
                    className="w-full h-full object-cover"
                    hoverZoom
                    objectPosition="50% 35%"
                    fallbackTitle={featured.title}
                    strength={20}
                  />
                </div>
                <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F6882] mb-3">
                      <span className="font-semibold text-[#0E7AA6]">
                        {featured.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{featured.buildingType}</span>
                    </div>

                    <h3 className="text-2xl sm:text-[28px] font-bold text-[#1F2340] leading-tight tracking-[-0.02em] group-hover:text-[#0E7AA6] transition-colors">
                      {featured.title}
                    </h3>

                    <p className="mt-3.5 text-sm text-[#4A5168] leading-[1.65]">
                      {featured.summary}
                    </p>
                  </div>

                  <div className="mt-8 pt-5 border-t border-[#DCE2EE]">
                    <div className="grid grid-cols-2 gap-4 mb-5">
                      {featured.highlights.slice(0, 2).map((h) => (
                        <div key={h.label}>
                          <p className="text-[11px] font-medium text-[#5F6882]">
                            {h.label}
                          </p>
                          <p className="text-sm font-bold text-[#1F2340] mt-0.5">
                            {h.value}
                          </p>
                        </div>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#1F2340] group-hover:text-[#0E7AA6] transition-colors">
                      View Details
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </button>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-6">
              {remaining.map((project, idx) => {
                const spanClass =
                  showFeaturedLayout && remaining.length === 5 && idx >= 3
                    ? 'lg:col-span-6'
                    : 'lg:col-span-4';

                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onSelectProject(project)}
                    style={{ animationDelay: `${Math.min(idx, 5) * 55}ms` }}
                    className={`${spanClass} card-stagger-in group text-left flex flex-col bg-[#F6F8FC] border border-[#DCE2EE] hover:border-[#0E7AA6] rounded-[4px] overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7AA6]`}
                  >
                    <div className="relative aspect-[16/10] w-full bg-[#1F2340] overflow-hidden">
                      <SafeImage
                        src={project.image}
                        alt={project.imageAlt}
                        className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.045]"
                        fallbackTitle={project.title}
                      />
                    </div>

                    <div className="p-5 sm:p-6 flex flex-col flex-1 w-full">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F6882] mb-2">
                        <span className="font-semibold text-[#0E7AA6]">
                          {project.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{project.buildingType}</span>
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-lg font-bold text-[#1F2340] leading-snug tracking-[-0.01em] group-hover:text-[#0E7AA6] transition-colors">
                          {project.title}
                        </h3>
                        <ArrowUpRight className="w-4 h-4 text-[#0E7AA6] shrink-0 mt-1 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>

                      <p className="mt-2.5 text-sm text-[#4A5168] leading-relaxed line-clamp-2 flex-1">
                        {project.summary}
                      </p>

                      <div className="mt-5 pt-4 border-t border-[#DCE2EE] flex items-center justify-between gap-3 text-xs font-semibold text-[#1F2340]">
                        <span>{project.highlights[0].value}</span>
                        <span className="text-[#0E7AA6]">{project.highlights[2].value}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
