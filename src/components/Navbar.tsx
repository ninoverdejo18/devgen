import React, { useState, useEffect } from "react";
import { ArrowUpRight, Sun, Moon } from "lucide-react";
import { useTheme, ThemeId } from "../themes/ThemeProvider";

interface NavbarProps {
  onContactClick: () => void;
}

// Simple local classnames helper
function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

export default function Navbar({ onContactClick }: NavbarProps) {
  const [time, setTime] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const { currentTheme, activeThemeId, setThemeId } = useTheme();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 15) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const getLogo = () => {
    switch (activeThemeId) {
      case "cyberpunk":
        return (
          <div className="flex items-center gap-2 font-mono text-sm tracking-widest text-accent-color animate-pulse">
            <img src="/D-logo.svg" alt="D" className="h-5 w-5 object-contain block p-0 m-0 border-0" />
            <span>[DEVENGINE//SYS_ON]</span>
          </div>
        );
      case "luxury":
        return (
          <div className="flex items-center gap-1.5 font-display text-lg italic font-light tracking-wide text-primary-text-color">
            <img src="/D-logo.svg" alt="D" className="h-5 w-5 object-contain block p-0 m-0 border-0" />
            <span>DevEngine</span>
            <span className="text-[10px] font-sans not-italic text-accent-color uppercase tracking-widest ml-1 font-bold">Atelier</span>
          </div>
        );
      case "light":
        return (
          <div className="flex items-center gap-2 font-sans text-sm font-bold tracking-tight text-primary-text-color">
            <img src="/D-logo.svg" alt="D" className="h-6 w-6 object-contain block p-0 m-0 border-0" />
            <span>DEVENGINE</span>
          </div>
        );
      case "dark":
      default:
        return (
          <div className="flex items-center gap-2.5">
            <img src="/D-logo.svg" alt="D" className="h-6 w-6 object-contain block p-0 m-0 border-0" />
            <span className="font-sans text-sm font-bold tracking-tight text-primary-text-color">
              DEVENGINE <span className="text-accent-color">LABS</span>
            </span>
          </div>
        );
    }
  };

  return (
    <header 
      className={cn(
        "fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300",
        scrolled 
          ? (activeThemeId === "light" ? "bg-[#D6DCFF]/80 backdrop-blur-md shadow-sm" : "bg-surface-color/80 backdrop-blur-md shadow-sm") 
          : "bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo / Brand */}
        <div className="flex items-center gap-2.5">
          {getLogo()}
        </div>

        {/* Navigation Links */}
        <nav 
          className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-wider uppercase text-secondary-text-color"
          style={{
            fontFamily: "var(--font-heading)",
            letterSpacing: activeThemeId === "cyberpunk" ? "0.15em" : activeThemeId === "luxury" ? "0.05em" : "0.08em"
          }}
        >
          <a href="#services" className="hover:text-accent-color transition-colors">
            Services
          </a>
          <a href="#how-we-work" className="hover:text-accent-color transition-colors">
            Methodology
          </a>
          <a href="#testimonials" className="hover:text-accent-color transition-colors">
            Impact
          </a>
          <a href="#tech-stack" className="hover:text-accent-color transition-colors">
            Technology
          </a>
        </nav>

        {/* Technical Status Bar / CTA */}
        <div className="flex items-center gap-3">
          {/* Theme Toggle Button */}
          <button
            onClick={() => setThemeId(activeThemeId === "light" ? "dark" : "light")}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border-color bg-surface-color/50 text-secondary-text-color hover:text-accent-color transition-colors duration-300 hover:bg-surface-hover-color cursor-pointer"
            aria-label="Toggle theme"
          >
            {activeThemeId === "light" ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </button>

          <button
            onClick={onContactClick}
            id="nav-cta-btn"
            className="group flex items-center gap-1.5 bg-accent-color px-4 py-2 text-xs font-semibold uppercase tracking-wider text-background-color transition-all duration-300 hover:bg-accent-hover-color active:scale-98 shadow-sm"
            style={{
              borderRadius: "var(--radius-button)",
              fontFamily: "var(--font-heading)"
            }}
          >
            Initiate Project
            <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>

      </div>
    </header>
  );
}
