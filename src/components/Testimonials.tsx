import React, { useState, useRef } from "react";
import { ChevronLeft, ChevronRight, Quote, ArrowRight, Star } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../themes/ThemeProvider";
import { BorderBeam } from "./BorderBeam";

export default function Testimonials() {
  const { currentTheme, activeThemeId } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);

  const testimonials = [
    {
      metric: "40% faster load times",
      quote: "DevEngine rewrote our core React application with ultra-lean modules and static page generation. Page load speeds decreased from 2.4s to 1.4s, boosting conversions almost overnight.",
      author: "Sarah Jenkins",
      role: "VP of Product, Finly SaaS",
      avatar: "SJ",
      caseStudy: "https://example.com/case-study-finly"
    },
    {
      metric: "250k daily active sessions",
      quote: "They developed our responsive web applications with extreme care. The performance is completely flawless, featuring rich transitions, sub-second latency, and responsive scaling.",
      author: "Devon Miller",
      role: "VP Engineering, Aura Mindfulness",
      avatar: "DM",
      caseStudy: "https://example.com/case-study-aura"
    },
    {
      metric: "80% reduction in VM costs",
      quote: "By redesigning our old legacy monolithic endpoints into globally distributed Edge API routes, DevEngine reduced our cloud infrastructure expenditures from $14,000/mo to $2,800/mo.",
      author: "Marcus Kael",
      role: "CTO, CloudScale Networks",
      avatar: "MK",
      caseStudy: "https://example.com/case-study-cloudscale"
    }
  ];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  return (
    <section id="testimonials" className="bg-bg-color py-20 md:py-28 border-b border-border-color transition-colors duration-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex items-center justify-between mb-16">
          <div className="text-left">
            <h2 
              className="text-3xl font-bold tracking-tight text-primary-text-color sm:text-4xl"
              style={{ 
                fontFamily: "var(--font-heading)",
                letterSpacing: currentTheme.typography.letterSpacingHeading,
                textTransform: currentTheme.typography.uppercaseHeadings ? "uppercase" : "none",
              }}
            >
              Client Feedback
            </h2>
          </div>

          {/* Navigation Arrows */}
          <div className="flex gap-2.5">
            <button
              onClick={handlePrev}
              className="flex h-10 w-10 items-center justify-center border border-border-color bg-surface-color text-primary-text-color transition-all hover:border-accent-color hover:text-accent-color active:scale-95 cursor-pointer"
              aria-label="Previous Testimonial"
              style={{
                borderRadius: activeThemeId === "cyberpunk" ? "0px" : "9999px"
              }}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={handleNext}
              className="flex h-10 w-10 items-center justify-center border border-border-color bg-surface-color text-primary-text-color transition-all hover:border-accent-color hover:text-accent-color active:scale-95 cursor-pointer"
              aria-label="Next Testimonial"
              style={{
                borderRadius: activeThemeId === "cyberpunk" ? "0px" : "9999px"
              }}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Carousel Window */}
        <div className="relative overflow-hidden min-h-[300px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.35, ease: "easeInOut" }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-surface-color border border-border-color p-8 sm:p-12 text-left shadow-theme-card relative overflow-hidden"
              style={{
                borderRadius: "var(--radius-card)"
              }}
            >
              <BorderBeam borderWidth={1.2} duration={9} lightWidth={280} />
              
              {/* Metric Column (Left Side) */}
              <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-border-color pb-8 lg:pb-0 lg:pr-8">
                <span className="font-mono text-[9px] font-bold text-accent-color uppercase tracking-widest block mb-1">
                  Client Result
                </span>
                <h3 
                  className="text-4xl sm:text-5xl font-extrabold tracking-tight text-primary-text-color"
                  style={{ fontFamily: "var(--font-heading)" }}
                >
                  {testimonials[currentIndex].metric}
                </h3>
                <div className="mt-4 flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-accent-color text-accent-color" />
                  ))}
                  <span className="font-mono text-[9px] text-secondary-text-color uppercase tracking-widest ml-1.5 font-bold">5.0 Verified Rating</span>
                </div>
              </div>

              {/* Quote Content Column (Right Side) */}
              <div className="lg:col-span-7 flex flex-col justify-between h-full pl-0 lg:pl-4">
                <div>
                  <Quote className="h-8 w-8 text-border-color mb-4 transform scale-x-[-1]" />
                  <p className="font-sans text-sm sm:text-base text-primary-text-color font-light leading-relaxed">
                    "{testimonials[currentIndex].quote}"
                  </p>
                </div>

                {/* Author Info */}
                <div className="mt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 pt-6 border-t border-border-color">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-color font-sans text-xs font-bold text-background-color">
                      {testimonials[currentIndex].avatar}
                    </div>
                    <div>
                      <h4 className="font-sans text-sm font-bold text-primary-text-color">{testimonials[currentIndex].author}</h4>
                      <p className="font-mono text-[9px] uppercase tracking-wider text-secondary-text-color font-bold">{testimonials[currentIndex].role}</p>
                    </div>
                  </div>
                </div>
              </div>

            </motion.div>
          </AnimatePresence>
        </div>

        {/* Dynamic Carousel Indicators */}
        <div className="flex items-center justify-center gap-2.5 mt-8">
          {testimonials.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`h-1.5 transition-all duration-300 focus:outline-none cursor-pointer ${
                idx === currentIndex ? "w-8 bg-accent-color" : "w-2 bg-border-color"
              }`}
              style={{
                borderRadius: activeThemeId === "cyberpunk" ? "0" : "9999px"
              }}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>

      </div>
    </section>
  );
}
