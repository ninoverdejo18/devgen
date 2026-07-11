import React, { useState } from "react";
import { Laptop, Database, Smartphone, Cloud, Layers, Cpu, ShieldAlert, Zap } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../themes/ThemeProvider";

type StackCategory = "frontend" | "backend" | "mobile" | "cloud";

// Render high-fidelity colorful brand logos
const renderTechLogo = (code: string) => {
  switch (code) {
    case "TS":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-[#3178C6] font-sans text-xs font-bold text-white shadow-sm select-none">
          TS
        </div>
      );
    case "RE":
    case "RN":
    case "RX":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-[#20232A] p-1.5 shadow-sm">
          <svg viewBox="-11.5 -10.23174 23 20.46348" className="h-full w-full">
            <circle cx="0" cy="0" r="2.05" fill="#61DAFB" />
            <g stroke="#61DAFB" strokeWidth="1" fill="none">
              <ellipse rx="11" ry="4.2" />
              <ellipse rx="11" ry="4.2" transform="rotate(60)" />
              <ellipse rx="11" ry="4.2" transform="rotate(120)" />
            </g>
          </svg>
        </div>
      );
    case "NX":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-black p-1.5 shadow-sm select-none">
          <svg viewBox="0 0 180 180" className="h-full w-full">
            <circle cx="90" cy="90" r="90" fill="#fff" />
            <path d="M140 140L75 55H55V125H68V75L127 140H140Z" fill="#000" />
          </svg>
        </div>
      );
    case "TW":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-slate-900 p-1.5 shadow-sm">
          <svg viewBox="0 0 24 24" className="h-full w-full" fill="none">
            <path d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.335 6.182 14.974 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C7.666 17.818 9.027 19 12.001 19c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.335 13.382 8.974 12 5.999 12h.002z" fill="#38BDF8"/>
          </svg>
        </div>
      );
    case "WA":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-[#654FF0] font-sans text-[10px] font-extrabold text-white select-none">
          WA
        </div>
      );
    case "ZU":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-[#4F3F2E] font-sans text-[10px] font-extrabold text-[#F59E0B] select-none font-mono">
          ZU
        </div>
      );
    case "ND":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-[#333333] p-1.5 shadow-sm">
          <svg viewBox="0 0 256 293" className="h-full w-full">
            <path d="M128 0L3 72.2v144.5L128 291l125-74.3V72.2L128 0zm-20 220v-58.4l-40.2 23.3V127l40.2-23.2v58.4l40.2-23.2v58.4l-40.2 23.2z" fill="#339933" />
          </svg>
        </div>
      );
    case "EX":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-[#2D3748] font-sans text-xs font-black text-white tracking-tighter select-none font-mono">
          EX
        </div>
      );
    case "QL":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-[#171E26] p-1.5">
          <svg viewBox="0 0 100 100" className="h-full w-full" fill="none">
            <polygon points="50,9 91,32 91,80 50,98 9,80 9,32" stroke="#E10098" strokeWidth="4" />
            <circle cx="50" cy="50" r="10" fill="#E10098" />
            <line x1="50" y1="9" x2="50" y2="98" stroke="#E10098" strokeWidth="2" />
            <line x1="9" y1="32" x2="91" y2="80" stroke="#E10098" strokeWidth="2" />
            <line x1="9" y1="80" x2="91" y2="32" stroke="#E10098" strokeWidth="2" />
          </svg>
        </div>
      );
    case "PG":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-slate-100 p-1.5 shadow-sm">
          <svg viewBox="0 0 64 64" className="h-full w-full">
            <path fill="#336791" d="M31.2 5.5C18.6 5.5 8.3 15.3 8.3 27.5c0 5.4 2 10.4 5.3 14.3l-.2.1c-.2.2-.4.4-.7.5-.7.4-1.3.8-1.8 1.3-.7.7-1.1 1.7-1.1 2.7 0 1 .4 1.9 1 2.6l.3.3c1.3 1.3 3 2.1 4.9 2.1 2.2 0 4.1-1 5.4-2.6 1.7-2.1 2.2-5 1.5-7.7-.3-1.1-.9-2.2-1.7-3 .9-.6 1.9-1.1 3-1.4 1.7-.5 3.4-.8 5.2-.8 7 0 13.1 3.2 17 8.3 2.3 3 5.4 4.8 9.1 4.8 6.1 0 11-4.9 11-11 0-14.4-11.4-25.6-25.6-25.6zm13.1 30.6c-.6 0-1.1-.5-1.1-1.1 0-.6.5-1.1 1.1-1.1.6 0 1.1.5 1.1 1.1-.1.6-.6 1.1-1.1 1.1zm2.3-4.5c-.6 0-1.1-.5-1.1-1.1 0-.6.5-1.1 1.1-1.1s1.1.5 1.1 1.1c0 .6-.5 1.1-1.1 1.1z"/>
          </svg>
        </div>
      );
    case "RD":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-[#D82C20] p-1.5">
          <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </div>
      );
    case "GO":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-[#00ADD8] font-sans text-xs font-extrabold text-white select-none font-mono">
          GO
        </div>
      );
    case "SW":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-slate-900 p-1 shadow-sm overflow-hidden">
          <svg viewBox="0 0 256 256" className="h-full w-full">
            <defs>
              <linearGradient id="swift-grad-stack" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FF8F26" />
                <stop offset="100%" stopColor="#FF3F1A" />
              </linearGradient>
            </defs>
            <rect width="256" height="256" rx="50" fill="url(#swift-grad-stack)" />
            <path d="M208 178c-10.2-22.3-28.4-44.5-51.2-59-10.4-6.6-21.8-12.2-33.8-15.5 12.7-.8 25.1 1.4 36.8 6.4-38.6-13.7-74.1-8.1-99.5 17.3 23.3-25.1 57.3-33.8 89.3-23.3-35-2-66.2 13-84 41.6 20.3-23.3 48.7-32.5 76.1-25.4-32.5-9.1-66.2 1.5-84.5 29.4-4.6 7.1-8.1 14.7-10.7 22.8 16.2-23.8 39.1-39.6 66.5-44.1-34 4.6-62.9 22.8-77.1 51.7 34-31 77.6-43.6 119.2-34-29.4-6.6-59.4-1.5-83.7 15.7 39.1-23.8 84.8-28.4 126.8-11.2-21.8-8.1-45.2-10.1-67-5.6 44.1-15.7 89.3-1.5 120.7 38.6-20.8-19.3-46.7-30.5-73.1-31.5 45.7 1 83.2 24.4 105.5 61.4z" fill="#FFF" />
          </svg>
        </div>
      );
    case "KT":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-slate-900 p-1 shadow-sm overflow-hidden">
          <svg viewBox="0 0 128 128" className="h-full w-full">
            <defs>
              <linearGradient id="kotlin-grad-stack" x1="0%" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor="#0095D5" />
                <stop offset="50%" stopColor="#804BDF" />
                <stop offset="100%" stopColor="#FF7A00" />
              </linearGradient>
            </defs>
            <path d="M128 128H0V0h128L64 64l64 64z" fill="url(#kotlin-grad-stack)" />
          </svg>
        </div>
      );
    case "FL":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-slate-900 p-1.5">
          <svg viewBox="0 0 24 24" className="h-full w-full">
            <path d="M13.5 1.5L2 13h5.5l6-6 6 6H25L13.5 1.5z" fill="#40D0FD" />
            <path d="M13.5 22.5l5.5-5.5H13.5l-3 3 3 2.5z" fill="#02569B" />
            <path d="M7.5 16.5l6-6h5.5l-6 6-5.5 0z" fill="#0175C2" />
          </svg>
        </div>
      );
    case "WS":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-[#232F3E] p-1 shadow-sm">
          <svg viewBox="0 0 256 100" className="h-full w-full">
            <path d="M21.3 73.5c24.6 15.6 57 24.3 89.4 24.3 54.4 0 103-24 135.3-62.7l-9.1-8.4c-29.3 35-73 56.7-122 56.7-29.3 0-58.4-7.6-80.6-21.7l-13 11.8z" fill="#FF9900" />
            <path d="M237 26.5c-3.8 1.1-12.2 4.2-18.2 5.7l2.3-15.6c1.1-7.6 1.9-15.2 1.9-15.2s-6.1 6.1-11.8 11L193.3 23c6.1-1.1 14.8-3 19-3.8l2.3-5.7c2.3-5.3 4.2-11.4 4.2-11.4s.8 7.6.8 15.6l17.4 8.8z" fill="#FF9900" />
          </svg>
        </div>
      );
    case "DK":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-slate-900 p-1 shadow-sm">
          <svg viewBox="0 0 24 24" className="h-full w-full" fill="#0db7ed">
            <path d="M13.983 11.078c0-.495-.402-.897-.897-.897h-1.347c-.495 0-.896.402-.896.897v1.345c0 .495.402.898.896.898h1.347c.495 0 .897-.403.897-.898v-1.345zM11.01 8.384c0-.495-.402-.897-.896-.897H8.767c-.495 0-.896.402-.896.897v1.345c0 .495.401.897.896.897h1.348c.494 0 .896-.402.896-.897V8.384zm3.834 0c0-.495-.402-.897-.897-.897h-1.347c-.495 0-.896.402-.896.897v1.345c0 .495.401.897.896.897h1.347c.495 0 .897-.402.897-.897V8.384zm3.833 2.694c0-.495-.402-.897-.896-.897h-1.348c-.495 0-.897.402-.897.897v1.345c0 .495.402.898.897.898h1.348c.494 0 .896-.403.896-.898v-1.345zm-7.667 0c0-.495-.402-.897-.896-.897H8.767c-.495 0-.896.402-.896.897v1.345c0 .495.401.898.896.898h1.348c.494 0 .896-.403.896-.898V11.078zm3.834 0c0-.495-.402-.897-.897-.897h-1.347c-.495 0-.896.402-.896.897v1.345c0 .495.402.898.896.898h1.347c.495 0 .897-.403.897-.898v-1.345zm3.833-2.694c0-.495-.402-.897-.896-.897h-1.348c-.495 0-.897.402-.897.897v1.345c0 .495.402.897.897.897h1.348c.494 0 .896-.402.896-.897V8.384zm3.833 2.694c0-.495-.402-.897-.896-.897h-1.348c-.495 0-.896.402-.896.897v1.345c0 .495.401.898.896.898h1.348c.494 0 .896-.403.896-.898v-1.345zM23.99 12.3c-.046-.01-.338-.046-.7-.113-.746-.14-1.923-.36-2.535-1.123-.318-.393-.418-.847-.42-1.34-.006-.89.176-1.745.545-2.527.1-.212.062-.317-.15-.36-.21-.044-.457-.062-.7-.044-.1.01-.22.04-.3.12-.55.572-.9 1.4-1 2.247-.024.237-.065.48-.22.673-.34.42-.87.42-1.37.42h-13.43c-.05 0-.1 0-.15.015-.46.06-.82.32-.97.75-.41 1.18-.36 2.37-.1 3.55.52 2.36 2.12 4 4.54 4.67 1.8.5 3.65.42 5.48.06 3.68-.72 6.83-2.91 9.88-5.06 1.44-.99 2.7-1.07 4.29-.4 1.13.48 2.06.35 2.5-.23.1-.13.12-.22.08-.34z"/>
          </svg>
        </div>
      );
    case "K8":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-[#326CE5] p-1 shadow-sm">
          <svg viewBox="0 0 512 499" className="h-full w-full">
            <path d="M256 0L42.2 102.5v294L256 499l213.8-102.5v-294L256 0z" fill="#ffffff" />
            <path d="M256 50.4L81.2 134.5v165L256 384l174.8-84.5v-165L256 50.4z" fill="#326CE5" />
            <path d="M256 94.5l-114 54.5v109l114 54.5 114-54.5v-109l-114-54.5z" fill="#ffffff" />
          </svg>
        </div>
      );
    case "CF":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-[#F38020] p-1.5 shadow-sm">
          <svg viewBox="0 0 24 24" className="h-full w-full" fill="#ffffff">
            <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z" />
          </svg>
        </div>
      );
    case "TF":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-[#5C4EE5] p-1.5 shadow-sm">
          <svg viewBox="0 0 24 24" className="h-full w-full" fill="#ffffff">
            <path d="M1.5 3h6v6h-6zm7.5 0h6v6H9zm7.5 0h6v6h-6zm-15 7.5h6v6h-6zm15 0h6v6h-6zm-7.5 7.5h6v6H9z" />
          </svg>
        </div>
      );
    case "VC":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-black p-1.5 shadow-sm">
          <svg viewBox="0 0 24 24" className="h-full w-full" fill="#ffffff">
            <polygon points="12,2 22,22 2,22" />
          </svg>
        </div>
      );
    default:
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-neutral-900 font-mono text-[9px] font-bold text-white shadow-sm">
          {code}
        </div>
      );
  }
};

export default function TechStack() {
  const { currentTheme, activeThemeId } = useTheme();
  const [activeCategory, setActiveCategory] = useState<StackCategory>("frontend");

  const categories = [
    { id: "frontend", name: "Frontend", icon: Laptop },
    { id: "backend", name: "Backend", icon: Database },
    { id: "mobile", name: "Mobile", icon: Smartphone },
    { id: "cloud", name: "Cloud & API", icon: Cloud },
  ];

  // Comprehensive tech specs with custom colored glow variables
  const techItems = {
    frontend: [
      { name: "React 19", role: "UI Library", code: "RE", glow: "rgba(97, 218, 251, 0.15)", borderGlow: "rgba(97, 218, 251, 0.4)", text: "Concurrent rendering & Server Actions" },
      { name: "Next.js 15", role: "Framework", code: "NX", glow: "rgba(255, 255, 255, 0.15)", borderGlow: "rgba(255, 255, 255, 0.4)", text: "Server-side hydration & route routing" },
      { name: "TypeScript 5.x", role: "Language", code: "TS", glow: "rgba(49, 120, 198, 0.15)", borderGlow: "rgba(49, 120, 198, 0.4)", text: "Strict type-safety & compile checks" },
      { name: "Tailwind CSS v4", role: "Styling", code: "TW", glow: "rgba(6, 182, 212, 0.15)", borderGlow: "rgba(6, 182, 212, 0.4)", text: "Zero-runtime JIT utility compilations" },
      { name: "WebAssembly", role: "Compute", code: "WA", glow: "rgba(101, 79, 240, 0.15)", borderGlow: "rgba(101, 79, 240, 0.4)", text: "High-performance heavy client workloads" },
      { name: "Zustand", role: "State Manager", code: "ZU", glow: "rgba(245, 158, 11, 0.15)", borderGlow: "rgba(245, 158, 11, 0.4)", text: "Surgical, slice-based state updates" },
    ],
    backend: [
      { name: "Node.js", role: "Runtime", code: "ND", glow: "rgba(51, 153, 51, 0.15)", borderGlow: "rgba(51, 153, 51, 0.4)", text: "Ultra-fast async event-driven runtime" },
      { name: "Express API", role: "Router", code: "EX", glow: "rgba(115, 115, 115, 0.15)", borderGlow: "rgba(115, 115, 115, 0.4)", text: "Robust middleware pipeline and routing" },
      { name: "GraphQL", role: "Query Lang", code: "QL", glow: "rgba(225, 0, 152, 0.15)", borderGlow: "rgba(225, 0, 152, 0.4)", text: "Client-specified precise data fetching" },
      { name: "PostgreSQL", role: "Database", code: "PG", glow: "rgba(65, 105, 225, 0.15)", borderGlow: "rgba(65, 105, 225, 0.4)", text: "Acid-compliant relational data engine" },
      { name: "Redis", role: "In-Memory Cache", code: "RD", glow: "rgba(220, 56, 45, 0.15)", borderGlow: "rgba(220, 56, 45, 0.4)", text: "Sub-millisecond transient cache layer" },
      { name: "Go / Golang", role: "Microservice", code: "GO", glow: "rgba(0, 173, 216, 0.15)", borderGlow: "rgba(0, 173, 216, 0.4)", text: "Concurrency-first light service binary" },
    ],
    mobile: [
      { name: "Swift / iOS", role: "Native OS", code: "SW", glow: "rgba(240, 81, 56, 0.15)", borderGlow: "rgba(240, 81, 56, 0.4)", text: "Declarative layouts via modern SwiftUI" },
      { name: "Kotlin / Android", role: "Native OS", code: "KT", glow: "rgba(127, 82, 255, 0.15)", borderGlow: "rgba(127, 82, 255, 0.4)", text: "Clean reactive flows with Jetpack Compose" },
      { name: "React Native", role: "Hybrid Core", code: "RN", glow: "rgba(97, 218, 251, 0.15)", borderGlow: "rgba(97, 218, 251, 0.4)", text: "Cross-platform core with native view bridges" },
      { name: "Flutter", role: "UI Engine", code: "FL", glow: "rgba(2, 86, 155, 0.15)", borderGlow: "rgba(2, 86, 155, 0.4)", text: "High-performance canvas rendering pipeline" },
    ],
    cloud: [
      { name: "AWS Services", role: "Infrastructure", code: "WS", glow: "rgba(255, 153, 0, 0.15)", borderGlow: "rgba(255, 153, 0, 0.4)", text: "Elastic compute, auto-scaling, global VPC" },
      { name: "Docker", role: "Container", code: "DK", glow: "rgba(36, 150, 237, 0.15)", borderGlow: "rgba(36, 150, 237, 0.4)", text: "Standardized package image virtualization" },
      { name: "Kubernetes", role: "Orchestrator", code: "K8", glow: "rgba(50, 108, 229, 0.15)", borderGlow: "rgba(50, 108, 229, 0.4)", text: "Production-scale auto-healing server mesh" },
      { name: "Cloudflare Edge", role: "CDN / DNS", code: "CF", glow: "rgba(243, 128, 32, 0.15)", borderGlow: "rgba(243, 128, 32, 0.4)", text: "DDoS mitigation & serverless global edge worker" },
      { name: "Terraform", role: "IaC Engine", code: "TF", glow: "rgba(92, 4, 229, 0.15)", borderGlow: "rgba(92, 4, 229, 0.4)", text: "Declarative infrastructure as code state" },
      { name: "Vercel / Netlify", role: "Deployment", code: "VC", glow: "rgba(255, 255, 255, 0.15)", borderGlow: "rgba(255, 255, 255, 0.4)", text: "Continuous Git deployment pipeline" },
    ],
  };

  return (
    <section id="tech-stack" className="bg-bg-color py-20 md:py-28 border-b border-border-color transition-colors duration-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Section Title */}
        <div className="mb-12">
          <div className="text-left">
            <h2 
              className="text-3xl font-bold tracking-tight text-primary-text-color sm:text-4xl"
              style={{ 
                fontFamily: "var(--font-heading)",
                letterSpacing: currentTheme.typography.letterSpacingHeading,
                textTransform: currentTheme.typography.uppercaseHeadings ? "uppercase" : "none",
              }}
            >
              Tech Stack Matrix
            </h2>
            <p className="font-sans text-xs sm:text-sm text-secondary-text-color max-w-2xl text-left font-light leading-relaxed mt-4">
              Hover over elements to inspect our optimized software dependencies. We bypass unstable stacks in favor of high-throughput standards.
            </p>
          </div>
        </div>

        {/* Categories Tab Navigation */}
        <div className="flex flex-wrap gap-2.5 justify-start mb-12 border-b border-border-color/60 pb-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as StackCategory)}
                className={`flex items-center gap-2 px-5 py-3.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-all duration-300 border focus:outline-none cursor-pointer ${
                  isSelected
                    ? "bg-accent-color text-background-color border-accent-color shadow-theme-button"
                    : "bg-surface-color text-secondary-text-color border-border-color hover:text-accent-color hover:border-accent-color"
                }`}
                style={{
                  borderRadius: "var(--radius-button)"
                }}
              >
                <Icon className="h-4 w-4" />
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Responsive Grid with brand-colored hover glow */}
        <div className="relative min-h-[300px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {techItems[activeCategory].map((tech) => (
                <div
                  key={tech.name}
                  className="group relative border border-border-color bg-surface-color p-5 sm:p-6 text-left transition-all duration-300 hover:border-accent-color shadow-theme-card"
                  style={{
                    borderRadius: "var(--radius-card)",
                    // Custom glow attributes
                    "--hover-glow": tech.glow,
                    "--hover-border-glow": tech.borderGlow,
                  } as React.CSSProperties}
                >
                  {/* CSS-based brand glow element */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none blur-xl"
                       style={{ 
                         backgroundColor: activeThemeId === "light" ? "transparent" : tech.glow,
                         borderRadius: "var(--radius-card)"
                       }} />
                  
                  <div className="relative z-10 flex items-start gap-4">
                    {/* Badge */}
                    <div className="h-10 w-10 shrink-0 transition-transform group-hover:scale-105">
                      {renderTechLogo(tech.code)}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-sans text-sm font-bold text-primary-text-color">
                          {tech.name}
                        </h3>
                        <span className="font-mono text-[8px] uppercase tracking-wider text-secondary-text-color bg-bg-color border border-border-color/60 px-2 py-0.5 rounded">
                          {tech.role}
                        </span>
                      </div>
                      <p className="font-sans text-xs text-secondary-text-color mt-2 font-light leading-relaxed">
                        {tech.text}
                      </p>
                    </div>
                  </div>

                  {/* Speed rating flash icon */}
                  <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-45 transition-opacity duration-300">
                    <Zap className="h-3 w-3 text-accent-color animate-pulse" />
                  </div>

                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

      </div>
    </section>
  );
}
