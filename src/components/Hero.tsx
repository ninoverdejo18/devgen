import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, Code2, Cpu, Database, Server, Star, Terminal, Sparkles, ChevronRight, Circle } from "lucide-react";
import { motion } from "motion/react";
import { useTheme } from "../themes/ThemeProvider";

interface HeroProps {
  onPrimaryClick: () => void;
  onSecondaryClick: () => void;
}

// Simple local classnames helper
function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

// Tech logo renderer
const renderTechLogo = (code: string) => {
  switch (code) {
    case "TS":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-[#3178C6] font-sans text-[10px] font-bold text-white shadow-sm select-none">
          TS
        </div>
      );
    case "RX":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-[#20232A] p-0.5 shadow-sm">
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
    case "TW":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-slate-900 p-0.5 shadow-sm">
          <svg viewBox="0 0 24 24" className="h-full w-full" fill="none">
            <path d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.335 6.182 14.974 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C7.666 17.818 9.027 19 12.001 19c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.335 13.382 8.974 12 5.999 12h.002z" fill="#38BDF8"/>
          </svg>
        </div>
      );
    case "ND":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-[#333333] p-0.5 shadow-sm">
          <svg viewBox="0 0 256 293" className="h-full w-full">
            <path d="M128 0L3 72.2v144.5L128 291l125-74.3V72.2L128 0zm-20 220v-58.4l-40.2 23.3V127l40.2-23.2v58.4l40.2-23.2v58.4l-40.2 23.2z" fill="#339933" />
          </svg>
        </div>
      );
    case "PG":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-slate-100 p-0.5 shadow-sm">
          <svg viewBox="0 0 64 64" className="h-full w-full">
            <path fill="#336791" d="M31.2 5.5C18.6 5.5 8.3 15.3 8.3 27.5c0 5.4 2 10.4 5.3 14.3l-.2.1c-.2.2-.4.4-.7.5-.7.4-1.3.8-1.8 1.3-.7.7-1.1 1.7-1.1 2.7 0 1 .4 1.9 1 2.6l.3.3c1.3 1.3 3 2.1 4.9 2.1 2.2 0 4.1-1 5.4-2.6 1.7-2.1 2.2-5 1.5-7.7-.3-1.1-.9-2.2-1.7-3 .9-.6 1.9-1.1 3-1.4 1.7-.5 3.4-.8 5.2-.8 7 0 13.1 3.2 17 8.3 2.3 3 5.4 4.8 9.1 4.8 6.1 0 11-4.9 11-11 0-14.4-11.4-25.6-25.6-25.6zm13.1 30.6c-.6 0-1.1-.5-1.1-1.1 0-.6.5-1.1 1.1-1.1.6 0 1.1.5 1.1 1.1-.1.6-.6 1.1-1.1 1.1zm2.3-4.5c-.6 0-1.1-.5-1.1-1.1 0-.6.5-1.1 1.1-1.1s1.1.5 1.1 1.1c0 .6-.5 1.1-1.1 1.1z"/>
          </svg>
        </div>
      );
    case "DK":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-slate-900 p-0.5 shadow-sm">
          <svg viewBox="0 0 24 24" className="h-full w-full" fill="#0db7ed">
            <path d="M13.983 11.078c0-.495-.402-.897-.897-.897h-1.347c-.495 0-.896.402-.896.897v1.345c0 .495.402.898.896.898h1.347c.495 0 .897-.403.897-.898v-1.345zM11.01 8.384c0-.495-.402-.897-.896-.897H8.767c-.495 0-.896.402-.896.897v1.345c0 .495.401.897.896.897h1.348c.494 0 .896-.402.896-.897V8.384zm3.834 0c0-.495-.402-.897-.897-.897h-1.347c-.495 0-.896.402-.896.897v1.345c0 .495.401.897.896.897h1.347c.495 0 .897-.402.897-.897V8.384zm3.833 2.694c0-.495-.402-.897-.896-.897h-1.348c-.495 0-.897.402-.897.897v1.345c0 .495.402.898.897.898h1.348c.494 0 .896-.403.896-.898v-1.345zm-7.667 0c0-.495-.402-.897-.896-.897H8.767c-.495 0-.896.402-.896.897v1.345c0 .495.401.898.896.898h1.348c.494 0 .896-.403.896-.898V11.078zm3.834 0c0-.495-.402-.897-.897-.897h-1.347c-.495 0-.896.402-.896.897v1.345c0 .495.402.898.896.898h1.347c.495 0 .897-.403.897-.898v-1.345zm3.833-2.694c0-.495-.402-.897-.896-.897h-1.348c-.495 0-.897.402-.897.897v1.345c0 .495.402.897.897.897h1.348c.494 0 .896-.402.896-.897V8.384zm3.833 2.694c0-.495-.402-.897-.896-.897h-1.348c-.495 0-.896.402-.896.897v1.345c0 .495.401.898.896.898h1.348c.494 0 .896-.403.896-.898v-1.345zM23.99 12.3c-.046-.01-.338-.046-.7-.113-.746-.14-1.923-.36-2.535-1.123-.318-.393-.418-.847-.42-1.34-.006-.89.176-1.745.545-2.527.1-.212.062-.317-.15-.36-.21-.044-.457-.062-.7-.044-.1.01-.22.04-.3.12-.55.572-.9 1.4-1 2.247-.024.237-.065.48-.22.673-.34.42-.87.42-1.37.42h-13.43c-.05 0-.1 0-.15.015-.46.06-.82.32-.97.75-.41 1.18-.36 2.37-.1 3.55.52 2.36 2.12 4 4.54 4.67 1.8.5 3.65.42 5.48.06 3.68-.72 6.83-2.91 9.88-5.06 1.44-.99 2.7-1.07 4.29-.4 1.13.48 2.06.35 2.5-.23.1-.13.12-.22.08-.34z"/>
          </svg>
        </div>
      );
    case "K8":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-[#326CE5] p-0.5 shadow-sm">
          <svg viewBox="0 0 512 499" className="h-full w-full">
            <path d="M256 0L42.2 102.5v294L256 499l213.8-102.5v-294L256 0z" fill="#ffffff" />
            <path d="M256 50.4L81.2 134.5v165L256 384l174.8-84.5v-165L256 50.4z" fill="#326CE5" />
            <path d="M256 94.5l-114 54.5v109l114 54.5 114-54.5v-109l-114-54.5z" fill="#ffffff" />
          </svg>
        </div>
      );
    case "WS":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-[#232F3E] p-0.5 shadow-sm">
          <svg viewBox="0 0 256 100" className="h-4 w-4">
            <path d="M21.3 73.5c24.6 15.6 57 24.3 89.4 24.3 54.4 0 103-24 135.3-62.7l-9.1-8.4c-29.3 35-73 56.7-122 56.7-29.3 0-58.4-7.6-80.6-21.7l-13 11.8z" fill="#FF9900" />
            <path d="M237 26.5c-3.8 1.1-12.2 4.2-18.2 5.7l2.3-15.6c1.1-7.6 1.9-15.2 1.9-15.2s-6.1 6.1-11.8 11L193.3 23c6.1-1.1 14.8-3 19-3.8l2.3-5.7c2.3-5.3 4.2-11.4 4.2-11.4s.8 7.6.8 15.6l17.4 8.8z" fill="#FF9900" />
          </svg>
        </div>
      );
    case "SW":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-slate-900 p-0.5 shadow-sm overflow-hidden">
          <svg viewBox="0 0 256 256" className="h-full w-full">
            <defs>
              <linearGradient id="swift-grad-hero" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FF8F26" />
                <stop offset="100%" stopColor="#FF3F1A" />
              </linearGradient>
            </defs>
            <rect width="256" height="256" rx="50" fill="url(#swift-grad-hero)" />
            <path d="M208 178c-10.2-22.3-28.4-44.5-51.2-59-10.4-6.6-21.8-12.2-33.8-15.5 12.7-.8 25.1 1.4 36.8 6.4-38.6-13.7-74.1-8.1-99.5 17.3 23.3-25.1 57.3-33.8 89.3-23.3-35-2-66.2 13-84 41.6 20.3-23.3 48.7-32.5 76.1-25.4-32.5-9.1-66.2 1.5-84.5 29.4-4.6 7.1-8.1 14.7-10.7 22.8 16.2-23.8 39.1-39.6 66.5-44.1-34 4.6-62.9 22.8-77.1 51.7 34-31 77.6-43.6 119.2-34-29.4-6.6-59.4-1.5-83.7 15.7 39.1-23.8 84.8-28.4 126.8-11.2-21.8-8.1-45.2-10.1-67-5.6 44.1-15.7 89.3-1.5 120.7 38.6-20.8-19.3-46.7-30.5-73.1-31.5 45.7 1 83.2 24.4 105.5 61.4z" fill="#FFF" />
          </svg>
        </div>
      );
    case "KT":
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-slate-900 p-0.5 shadow-sm overflow-hidden">
          <svg viewBox="0 0 128 128" className="h-full w-full">
            <defs>
              <linearGradient id="kotlin-grad-hero" x1="0%" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor="#0095D5" />
                <stop offset="50%" stopColor="#804BDF" />
                <stop offset="100%" stopColor="#FF7A00" />
              </linearGradient>
            </defs>
            <path d="M128 128H0V0h128L64 64l64 64z" fill="url(#kotlin-grad-hero)" />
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

// Shape-Landing-Hero elegant shape background element
function ElegantShape({
  className,
  delay = 0,
  width = 400,
  height = 100,
  rotate = 0,
  gradient = "from-white/[0.08]",
}: {
  className?: string;
  delay?: number;
  width?: number;
  height?: number;
  rotate?: number;
  gradient?: string;
}) {
  const { activeThemeId } = useTheme();

  const isLight = activeThemeId === "light";
  const isCyber = activeThemeId === "cyberpunk";
  const isLuxury = activeThemeId === "luxury";

  const borderClass = isLight 
    ? "border-slate-300/40" 
    : isCyber 
    ? "border-cyan-400/[0.22]" 
    : isLuxury 
    ? "border-amber-500/[0.12]" 
    : "border-white/[0.15]";

  const shadowClass = isLight 
    ? "shadow-[0_12px_40px_-6px_rgba(15,23,42,0.12),0_4px_16px_-4px_rgba(15,23,42,0.08)]" 
    : isCyber 
    ? "shadow-[0_0_20px_rgba(0,255,255,0.1)]" 
    : isLuxury 
    ? "shadow-[0_8px_32px_0_rgba(197,160,89,0.03)]" 
    : "shadow-[0_8px_32px_0_rgba(255,255,255,0.08)]";

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: -150,
        rotate: rotate - 15,
      }}
      animate={{
        opacity: 1,
        y: 0,
        rotate: rotate,
      }}
      transition={{
        duration: 2.4,
        delay,
        ease: [0.23, 0.86, 0.39, 0.96],
        opacity: { duration: 1.2 },
      }}
      className={cn("absolute", className)}
    >
      <motion.div
        animate={{
          y: [0, 15, 0],
        }}
        transition={{
          duration: 12,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
        style={{
          width,
          height,
        }}
        className="relative"
      >
        <div
          className={cn(
            "absolute inset-0 rounded-full",
            isLight ? "bg-white/30" : "",
            "bg-gradient-to-r to-transparent",
            gradient,
            "backdrop-blur-[2px] border-2",
            borderClass,
            shadowClass,
            "after:absolute after:inset-0 after:rounded-full",
            isLight 
              ? "after:bg-[radial-gradient(circle_at_50%_50%,rgba(99,102,241,0.08),transparent_70%)]" 
              : isCyber 
              ? "after:bg-[radial-gradient(circle_at_50%_50%,rgba(0,255,255,0.08),transparent_70%)]"
              : isLuxury
              ? "after:bg-[radial-gradient(circle_at_50%_50%,rgba(197,160,89,0.08),transparent_70%)]"
              : "after:bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.15),transparent_70%)]"
          )}
        />
      </motion.div>
    </motion.div>
  );
}

export default function Hero({ onPrimaryClick, onSecondaryClick }: HeroProps) {
  const { currentTheme, activeThemeId } = useTheme();

  const isLight = activeThemeId === "light";
  const isCyber = activeThemeId === "cyberpunk";
  const isLuxury = activeThemeId === "luxury";

  const techStacks = [
    { name: "TypeScript", code: "TS", desc: "Type-Safe JS" },
    { name: "React / Next.js", code: "RX", desc: "Frontend Standard" },
    { name: "Tailwind CSS", code: "TW", desc: "Engineered Design" },
    { name: "Node.js / Express", code: "ND", desc: "Server Architectures" },
    { name: "PostgreSQL", code: "PG", desc: "Relational Storage" },
    { name: "Docker", code: "DK", desc: "Isolated Runtimes" },
    { name: "Kubernetes", code: "K8", desc: "Orchestration Scale" },
    { name: "Amazon Web Services", code: "WS", desc: "Global CDN" },
    { name: "iOS Swift", code: "SW", desc: "Native Performance" },
    { name: "Android Kotlin", code: "KT", desc: "Native Experience" },
  ];

  const getHeadingText = () => {
    switch (activeThemeId) {
      case "cyberpunk":
        return (
          <span className="block">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-cyan-400 animate-pulse tracking-widest text-shadow-glow block font-black">
              Designing & Developing
            </span>
            <span className="text-cyan-300/80 text-lg sm:text-2xl md:text-3xl lg:text-4xl block mt-4 font-mono tracking-wider uppercase font-medium">
              next-generation software solutions
            </span>
          </span>
        );
      case "luxury":
        return (
          <span className="block">
            <span className="font-display luxury-text-gold italic font-light tracking-wide leading-none block text-5xl sm:text-6xl md:text-7xl lg:text-8xl">
              Designing & Developing
            </span>
            <span className="not-italic text-amber-500/70 text-base sm:text-xl md:text-2xl lg:text-3xl block mt-4 tracking-widest uppercase font-sans font-medium">
              next-generation software solutions
            </span>
          </span>
        );
      case "light":
        return (
          <span className="block">
            <span className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 bg-clip-text text-transparent font-extrabold tracking-tight block">
              Designing & Developing
            </span>
            <span className="text-indigo-600/80 text-lg sm:text-2xl md:text-3xl lg:text-4xl block mt-4 font-semibold tracking-wider uppercase font-mono">
              next-generation software solutions
            </span>
          </span>
        );
      case "dark":
      default:
        return (
          <span className="block">
            <span className="bg-gradient-to-r from-white via-neutral-100 to-neutral-300 bg-clip-text text-transparent block font-extrabold tracking-tight">
              Designing & Developing
            </span>
            <span className="text-accent-color/90 text-lg sm:text-2xl md:text-3xl lg:text-4xl block mt-4 font-semibold tracking-wider uppercase font-mono">
              next-generation software solutions
            </span>
          </span>
        );
    }
  };

  const fadeUpVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: 1,
        delay: 0.5 + i * 0.2,
        ease: [0.25, 0.4, 0.25, 1],
      },
    }),
  };

  return (
    <section 
      className={cn(
        "relative min-h-screen w-full flex flex-col justify-between overflow-hidden pt-32 md:pt-36 pb-8 transition-colors duration-400 border-b border-border-color",
        isLight ? "bg-[#D6DCFF]" : isCyber ? "bg-[#0c0f1d]" : isLuxury ? "bg-[#0D0B09]" : "bg-[#090D16]"
      )}
    >
      {/* 1. Dynamic Vigilante Blurs & Background gradients */}
      <div className={cn(
        "absolute inset-0 blur-3xl pointer-events-none",
        isLight 
          ? "bg-gradient-to-br from-indigo-500/[0.06] via-transparent to-rose-500/[0.06]" 
          : isCyber
          ? "bg-gradient-to-br from-cyan-500/[0.08] via-transparent to-fuchsia-500/[0.08]"
          : isLuxury
          ? "bg-gradient-to-br from-amber-500/[0.05] via-transparent to-yellow-600/[0.05]"
          : "bg-gradient-to-br from-indigo-500/[0.05] via-transparent to-rose-500/[0.05]"
      )} />

      {/* 2. Shape Landing Hero floating geometric shapes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <ElegantShape
          delay={0.3}
          width={600}
          height={140}
          rotate={12}
          gradient={
            isLight 
              ? "from-indigo-500/[0.16]" 
              : isCyber 
              ? "from-cyan-500/[0.18]" 
              : isLuxury 
              ? "from-amber-500/[0.12]" 
              : "from-indigo-500/[0.15]"
          }
          className="left-[-10%] md:left-[-5%] top-[15%] md:top-[20%]"
        />

        <ElegantShape
          delay={0.5}
          width={500}
          height={120}
          rotate={-15}
          gradient={
            isLight 
              ? "from-rose-500/[0.16]" 
              : isCyber 
              ? "from-fuchsia-500/[0.18]" 
              : isLuxury 
              ? "from-yellow-600/[0.12]" 
              : "from-rose-500/[0.15]"
          }
          className="right-[-5%] md:right-[0%] top-[60%] md:top-[65%]"
        />

        <ElegantShape
          delay={0.4}
          width={300}
          height={80}
          rotate={-8}
          gradient={
            isLight 
              ? "from-violet-500/[0.16]" 
              : isCyber 
              ? "from-purple-500/[0.15]" 
              : isLuxury 
              ? "from-orange-500/[0.1]" 
              : "from-violet-500/[0.15]"
          }
          className="left-[5%] md:left-[10%] bottom-[20%] md:bottom-[25%]"
        />

        <ElegantShape
          delay={0.6}
          width={200}
          height={60}
          rotate={20}
          gradient={
            isLight 
              ? "from-amber-500/[0.16]" 
              : isCyber 
              ? "from-yellow-500/[0.15]" 
              : isLuxury 
              ? "from-stone-500/[0.1]" 
              : "from-amber-500/[0.15]"
          }
          className="right-[15%] md:right-[20%] top-[10%] md:top-[15%]"
        />

        <ElegantShape
          delay={0.7}
          width={150}
          height={40}
          rotate={-25}
          gradient={
            isLight 
              ? "from-cyan-500/[0.14]" 
              : isCyber 
              ? "from-cyan-400/[0.15]" 
              : isLuxury 
              ? "from-amber-600/[0.1]" 
              : "from-cyan-500/[0.12]"
          }
          className="left-[20%] md:left-[25%] top-[5%] md:top-[10%]"
        />
      </div>

      {/* 3. Invisible top spacer to clear sticky navbar */}
      <div className="h-1 w-full" />

      {/* 4. Center Content Block */}
      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center my-auto flex flex-col items-center justify-center">
        


        {/* Heading Copy (Fades Up) */}
        <motion.div
          custom={1}
          variants={fadeUpVariants}
          initial="hidden"
          animate="visible"
        >
          <h1 
            className={cn(
              "font-display font-black tracking-tight text-4xl sm:text-6xl md:text-8xl leading-[1.05] mb-6 md:mb-8",
              isLight ? "text-slate-950" : "text-white"
            )}
            style={{
              fontFamily: "var(--font-heading)",
              letterSpacing: currentTheme.typography.letterSpacingHeading,
              textTransform: currentTheme.typography.uppercaseHeadings ? "uppercase" : "none",
            }}
          >
            {getHeadingText()}
          </h1>
        </motion.div>



        {/* Interactive CTA buttons (Fades Up) */}
        <motion.div 
          custom={3}
          variants={fadeUpVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto"
        >
          <button
            onClick={onPrimaryClick}
            className="w-full sm:w-auto bg-accent-color hover:bg-accent-hover-color text-background-color px-8 py-3.5 text-xs font-bold uppercase tracking-widest shadow-lg transition-all active:scale-98 cursor-pointer"
            style={{
              borderRadius: "var(--radius-button)",
              fontFamily: "var(--font-heading)"
            }}
          >
            Deploy Project
          </button>

          <button
            onClick={onSecondaryClick}
            className="w-full sm:w-auto border border-border-color bg-surface-color/40 hover:bg-surface-hover-color text-primary-text-color px-8 py-3.5 text-xs font-bold uppercase tracking-widest transition-all active:scale-98 cursor-pointer"
            style={{
              borderRadius: "var(--radius-button)",
              fontFamily: "var(--font-heading)"
            }}
          >
            Our Methodology
          </button>
        </motion.div>



      </div>

      {/* 5. Ambient Vignette Overlay for smooth bottom transition */}
      <div className={cn(
        "absolute inset-0 pointer-events-none z-0",
        isLight
          ? "bg-gradient-to-t from-[#D6DCFF] via-transparent to-[#D6DCFF]/10"
          : isCyber
          ? "bg-gradient-to-t from-[#0c0f1d] via-transparent to-[#0c0f1d]/20"
          : isLuxury
          ? "bg-gradient-to-t from-[#0D0B09] via-transparent to-[#0D0B09]/20"
          : "bg-gradient-to-t from-[#090D16] via-transparent to-[#090D16]/20"
      )} />

      {/* 6. Continuous Horizontal Technology Marquee */}
      <div 
        className="relative mt-12 w-full overflow-hidden border-y border-border-color bg-surface-color/50 py-4.5 transition-colors duration-400 z-10"
      >
        <div className="absolute top-0 bottom-0 left-0 w-16 sm:w-32 bg-gradient-to-r from-bg-color to-transparent z-10 pointer-events-none" />
        <div className="absolute top-0 bottom-0 right-0 w-16 sm:w-32 bg-gradient-to-l from-bg-color to-transparent z-10 pointer-events-none" />
        
        <div className="animate-marquee flex gap-10 items-center">
          {[...techStacks, ...techStacks].map((tech, idx) => (
            <div 
              key={idx} 
              className="flex items-center gap-3.5 rounded border border-border-color bg-background-color/60 px-4.5 py-2.5 transition-all hover:border-accent-color"
              style={{
                borderRadius: "var(--radius-button)"
              }}
            >
              <div className="h-5 w-5">
                {renderTechLogo(tech.code)}
              </div>
              <div className="flex flex-col text-left">
                <span className="font-sans text-xs font-extrabold tracking-tight text-primary-text-color">{tech.name}</span>
                <span className="font-mono text-[8px] uppercase tracking-wider text-secondary-text-color font-light">{tech.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
