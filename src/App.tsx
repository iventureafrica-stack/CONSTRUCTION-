import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { InsightItem, ProjectItem, ServiceItem } from './data/siteData';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { AboutSection } from './components/AboutSection';
import { ProjectsSection } from './components/ProjectsSection';
import { CalloutStatsBand } from './components/CalloutStatsBand';
import { TeamSection } from './components/TeamSection';
import { InsightsSection } from './components/InsightsSection';
import {
  ContactEstimatorSection,
  SavedInquiry,
} from './components/ContactEstimatorSection';
import { Footer } from './components/Footer';
import {
  InsightModal,
  ProjectModal,
  QuoteModal,
  ServiceModal,
} from './components/Modals';
import { Toast, ToastMessage } from './components/Toast';

const STORAGE_KEY = 'elevonic_inquiries_v1';

export default function App() {
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedInsight, setSelectedInsight] = useState<InsightItem | null>(null);
  const [quoteContext, setQuoteContext] = useState<string | null>(null);
  const [inquiries, setInquiries] = useState<SavedInquiry[]>([]);
  const [showInquiries, setShowInquiries] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((text: string, tone: 'success' | 'info' = 'success') => {
    setToast({ id: Date.now(), text, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setInquiries(parsed);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const persistInquiries = (next: SavedInquiry[]) => {
    setInquiries(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write errors
    }
  };

  const handleInquirySaved = (inquiry: SavedInquiry) => {
    persistInquiries([inquiry, ...inquiries].slice(0, 20));
  };

  const handleDeleteInquiry = (id: string) => {
    persistInquiries(inquiries.filter((item) => item.id !== id));
    notify(`Removed saved inquiry ${id}.`, 'info');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9FB] text-[#2C2830]">
      <Header onOpenQuote={(ctx) => setQuoteContext(ctx || 'General Elevator Inquiry')} />

      <main id="main-content" className="flex-1">
        {/* Banner slideshow */}
        <Hero onOpenQuote={(ctx) => setQuoteContext(ctx || 'New Site Survey')} />

        {/* Estimation module immediately after banner slideshow */}
        <ContactEstimatorSection
          onInquirySaved={handleInquirySaved}
          onNotify={notify}
        />

        {/* Saved inquiries log shown right beneath estimator when entries exist */}
        {inquiries.length > 0 && (
          <section className="bg-white border-y border-[#E3DEE8]" aria-label="Saved inquiries">
            <div className="max-w-7xl mx-auto px-5 sm:px-8">
              <button
                type="button"
                aria-expanded={showInquiries}
                onClick={() => setShowInquiries((prev) => !prev)}
                className="w-full min-h-[52px] py-3 flex items-center justify-between gap-4 text-xs sm:text-sm text-[#2C2830] cursor-pointer"
              >
                <span className="font-semibold">
                  Saved Inquiries{' '}
                  <span className="text-[#6B587C] tabular-nums">({inquiries.length})</span>
                </span>
                <span className="inline-flex items-center gap-2 text-xs font-medium text-[#5A5461]">
                  <span>{showInquiries ? 'Hide list' : 'View list'}</span>
                  {showInquiries ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </span>
              </button>

              {showInquiries && (
                <div className="pb-6 panel-enter overflow-x-auto">
                  <table className="w-full text-left border-t border-[#E3DEE8] text-xs sm:text-sm min-w-[600px]">
                    <thead>
                      <tr className="border-b border-[#E3DEE8] text-[#6E6775]">
                        <th className="py-3 pr-4 font-semibold">Reference</th>
                        <th className="py-3 pr-4 font-semibold">Scope</th>
                        <th className="py-3 pr-4 font-semibold">Stops</th>
                        <th className="py-3 pr-4 font-semibold">Date</th>
                        <th className="py-3 text-right font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E3DEE8]">
                      {inquiries.map((inq) => (
                        <tr key={inq.id}>
                          <td className="py-3 pr-4 font-semibold text-[#6B587C] tabular-nums">
                            {inq.id}
                          </td>
                          <td className="py-3 pr-4 text-[#2C2830]">{inq.buildingType}</td>
                          <td className="py-3 pr-4 text-[#5A5461] tabular-nums">
                            {inq.floors} floors
                          </td>
                          <td className="py-3 pr-4 text-[#5A5461] tabular-nums">
                            {inq.createdAt}
                          </td>
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteInquiry(inq.id)}
                              aria-label={`Remove inquiry ${inq.id}`}
                              className="inline-flex items-center justify-center w-9 h-9 text-[#7D7588] hover:text-[#A52E46] rounded-[4px] cursor-pointer btn-tactile"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}

        <Services
          onSelectService={setSelectedService}
          onOpenQuote={(ctx) => setQuoteContext(ctx || 'Service Inquiry')}
        />
        <AboutSection onOpenQuote={(ctx) => setQuoteContext(ctx || 'Engineering Consultation')} />
        <ProjectsSection onSelectProject={setSelectedProject} />
        <CalloutStatsBand onOpenQuote={(ctx) => setQuoteContext(ctx || 'Project Consultation')} />
        <TeamSection />
        <InsightsSection onSelectInsight={setSelectedInsight} />
      </main>

      <Footer onNotify={notify} />

      <Toast toast={toast} onDismiss={() => setToast(null)} />

      {selectedService && (
        <ServiceModal
          service={selectedService}
          onClose={() => setSelectedService(null)}
          onRequestQuote={(ctx) => setQuoteContext(ctx)}
        />
      )}

      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onRequestQuote={(ctx) => setQuoteContext(ctx)}
        />
      )}

      {selectedInsight && (
        <InsightModal
          insight={selectedInsight}
          onClose={() => setSelectedInsight(null)}
        />
      )}

      {quoteContext !== null && (
        <QuoteModal
          context={quoteContext}
          onClose={() => setQuoteContext(null)}
          onInquirySaved={handleInquirySaved}
          onNotify={notify}
        />
      )}
    </div>
  );
}
