import React, { useRef, useEffect } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import BentoGrid from "./components/BentoGrid";
import InteractiveShowcase from "./components/InteractiveShowcase";
import Testimonials from "./components/Testimonials";
import TechStack from "./components/TechStack";
import ClosingCTA from "./components/ClosingCTA";
import { useTheme } from "./themes/ThemeProvider";
import { ExternalLink } from "lucide-react";
import { motion } from "motion/react";
import Lenis from "lenis";

function MainAppContent() {
  const formRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const { currentTheme, activeThemeId } = useTheme();

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.07, // Custom linear interpolation for that classic, premium Locomotive inertia feel
      wheelMultiplier: 0.9, // Balanced scroll speed sensitivity
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
    });

    lenisRef.current = lenis;

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Helper function to smooth scroll to the closing CTA form
  const handleScrollToForm = () => {
    if (lenisRef.current && formRef.current) {
      lenisRef.current.scrollTo(formRef.current);
    } else {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Helper function to smooth scroll to methodology/how-we-work
  const handleScrollToMethodology = () => {
    const target = document.getElementById("how-we-work");
    if (lenisRef.current && target) {
      lenisRef.current.scrollTo(target);
    } else {
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div 
      className="relative min-h-screen bg-bg-color text-primary-text-color transition-colors duration-400 selection:bg-accent-color selection:text-background-color"
      style={{
        fontFamily: "var(--font-body)"
      }}
    >
      
      {/* 1. Global Navigation Bar */}
      <Navbar onContactClick={handleScrollToForm} />

      {/* Main Core Layout */}
      <main>
        {/* 3. Hero Header Section */}
        <Hero 
          onPrimaryClick={handleScrollToForm} 
          onSecondaryClick={handleScrollToMethodology} 
        />

        {/* 4. Services Bento Grid Section */}
        <BentoGrid />

        {/* 5. Interactive Showcase Section */}
        <InteractiveShowcase />

        {/* 7. High-Glow Tech Stack Grid */}
        <TechStack />

        {/* 6. Testimonial Swipe Showcase */}
        <Testimonials />

        {/* 8. Dark Closing 2-Step Lead Capture Form */}
        <ClosingCTA formRef={formRef} />
      </main>

      {/* 9. Dynamic Developer-Centric Theme-Aware Footer */}
      <footer className="bg-surface-color text-secondary-text-color font-sans text-xs tracking-wider py-14 px-4 sm:px-6 lg:px-8 border-t border-border-color transition-colors duration-400">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
          
          {/* Copyrights and Identity */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-center md:justify-start gap-2 text-primary-text-color font-display font-bold text-xs tracking-tight">
              <span className="h-2 w-2 rounded-full bg-accent-color animate-ping"></span>
              DEVENGINE AGENCY
            </div>
            <span>© {new Date().getFullYear()} DevEngine. All rights reserved. • Created by <a href="https://nverdejo.vercel.app/" target="_blank" rel="noopener noreferrer" className="text-primary-text-color font-medium hover:text-accent-color transition-colors underline decoration-dotted underline-offset-4">Niño Verdejo</a></span>
          </div>

          {/* Social connections */}
          <div className="flex gap-6 font-mono text-[10px] uppercase">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-accent-color transition-colors flex items-center gap-1">
              GitHub <ExternalLink className="h-2.5 w-2.5" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:text-accent-color transition-colors flex items-center gap-1">
              Twitter <ExternalLink className="h-2.5 w-2.5" />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="hover:text-accent-color transition-colors flex items-center gap-1">
              LinkedIn <ExternalLink className="h-2.5 w-2.5" />
            </a>
          </div>

        </div>
      </footer>

    </div>
  );
}

export default function App() {
  return <MainAppContent />;
}
