import React, { useState } from "react";
import { HelpCircle, ChevronDown, ChevronUp, BookOpen, MessageSquare, ShieldCheck, Zap } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../themes/ThemeProvider";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: "general" | "process" | "tech";
}

const FAQ_DATA: FAQItem[] = [
  {
    id: "faq-1",
    question: "What technologies does DevEngine specialize in?",
    answer: "We are experts in the modern full-stack ecosystem. Our core specializations include TypeScript, React with Vite, Next.js, Node.js/Express, Tailwind CSS, and cloud architectures like Google Cloud Platform, Firebase (Firestore/Auth), and relational databases via Cloud SQL. We ensure production-ready, type-safe code for all applications.",
    category: "tech",
  },
  {
    id: "faq-2",
    question: "How do you handle project management and communication?",
    answer: "We ditch bureaucratic bloat for agility. We use a lightweight, structural scope-selector approach to lock down requirements instantly. Once queued, you receive a dedicated communication channel (Slack or Discord) directly with your elite engineering squad, paired with live staging links updated on every single build compilation.",
    category: "process",
  },
  {
    id: "faq-3",
    question: "Can you integrate with existing codebases or do you only build from scratch?",
    answer: "Both. Whether you need a completely fresh, high-performance application built from the ground up or incremental, highly optimized module integrations inside an existing codebase, our team performs surgical audits, refactoring, and seamless cross-framework migrations to fit your ecosystem.",
    category: "general",
  },
  {
    id: "faq-4",
    question: "What is your typical timeline for a custom software build?",
    answer: "Speed is one of our primary core advantages. We launch high-fidelity, interactive prototypes in as little as 2 to 3 weeks. Production-ready, fully scaled applications with deep custom integrations typically compile to deployment in 6 to 12 weeks depending on the verified scope of features.",
    category: "process",
  },
  {
    id: "faq-5",
    question: "How does DevEngine ensure security and scalability?",
    answer: "Security and scale are integrated directly into our boilerplate pipelines. We enforce strict server-side API proxy routes to protect sensitive credentials, apply rigorous Firestore security rules or database constraints, and construct scale-to-zero container engines to run efficiently without bloating maintenance budgets.",
    category: "tech",
  },
  {
    id: "faq-6",
    question: "How do we get started with a project?",
    answer: "Simply scroll down to our lightweight structural scope selector at the bottom of this page. Fill out your requirements, choose your stack complexity, and submit. Our compile pipeline instantly registers your intent and notifies an engineer to schedule a kickoff.",
    category: "general",
  },
];

export default function FAQ() {
  const { currentTheme, activeThemeId } = useTheme();
  const [expandedId, setExpandedId] = useState<string | null>("faq-1");

  const filteredFAQs = FAQ_DATA;

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "tech":
        return <Zap className="h-4 w-4 text-purple-500" />;
      case "process":
        return <MessageSquare className="h-4 w-4 text-emerald-500" />;
      default:
        return <BookOpen className="h-4 w-4 text-sky-500" />;
    }
  };

  return (
    <section 
      id="faq" 
      className="py-20 md:py-28 bg-bg-color border-b border-border-color transition-colors duration-400 relative overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header Block */}
        <div className="text-left mb-16">
          <h2 
            className="text-3xl font-bold tracking-tight text-primary-text-color sm:text-4xl"
            style={{ 
              fontFamily: "var(--font-heading)",
              letterSpacing: currentTheme.typography.letterSpacingHeading,
              textTransform: currentTheme.typography.uppercaseHeadings ? "uppercase" : "none",
            }}
          >
            Frequently Asked Questions
          </h2>
          <p className="mt-3 font-sans text-sm text-secondary-text-color max-w-xl font-light leading-relaxed">
            Get instant answers regarding our modern development pipelines, collaboration structure, and elite tech delivery metrics.
          </p>
        </div>

        {/* Accordion FAQ Grid */}
        <div className="space-y-4 w-full">
          <AnimatePresence mode="popLayout">
            {filteredFAQs.map((faq) => {
              const isExpanded = expandedId === faq.id;
              return (
                <motion.div
                  key={faq.id}
                  id={faq.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className={`border bg-surface-color transition-all duration-300 overflow-hidden shadow-theme-card hover:shadow-theme-card-hover ${
                    isExpanded 
                      ? "border-accent-color/40 ring-1 ring-accent-color/5" 
                      : "border-border-color hover:border-accent-color/25"
                  }`}
                  style={{ borderRadius: "var(--radius-card)" }}
                >
                  <button
                    onClick={() => toggleExpand(faq.id)}
                    className="w-full text-left px-6 py-5 flex items-center justify-between gap-4 focus:outline-none group cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      <span className="flex-shrink-0 p-1.5 rounded-lg bg-bg-color border border-border-color text-accent-color">
                        {getCategoryIcon(faq.category)}
                      </span>
                      <span className="font-display font-semibold text-sm sm:text-base text-primary-text-color tracking-tight group-hover:text-accent-color transition-colors">
                        {faq.question}
                      </span>
                    </div>
                    <span className="flex-shrink-0 text-secondary-text-color group-hover:text-accent-color transition-colors">
                      {isExpanded ? (
                        <ChevronUp className="h-4.5 w-4.5" />
                      ) : (
                        <ChevronDown className="h-4.5 w-4.5" />
                      )}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                      >
                        <div className="px-6 pb-6 pt-1 border-t border-border-color/50">
                          <p className="font-sans text-xs sm:text-sm text-secondary-text-color font-light leading-relaxed pl-12">
                            {faq.answer}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

      </div>
    </section>
  );
}
