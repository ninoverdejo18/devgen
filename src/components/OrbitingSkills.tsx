import React, { useEffect, useState, memo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, CheckCircle } from "lucide-react";
import { useTheme } from "../themes/ThemeProvider";

// --- Type Definitions ---
type IconType = "html" | "css" | "javascript" | "react" | "node" | "tailwind";

type GlowColor = "cyan" | "purple";

interface SkillIconProps {
  type: IconType;
}

interface SkillConfig {
  id: string;
  orbitRadius: number;
  size: number;
  speed: number;
  iconType: IconType;
  phaseShift: number;
  glowColor: GlowColor;
  label: string;
  description: string;
  features: string[];
}

interface OrbitingSkillProps {
  config: SkillConfig;
  angle: number;
  onClick: (id: string) => void;
}

interface GlowingOrbitPathProps {
  radius: number;
  glowColor?: GlowColor;
  animationDelay?: number;
}

// --- High-Quality SVG Icon Components ---
const iconComponents: Record<IconType, { component: () => React.JSX.Element; color: string }> = {
  html: {
    component: () => (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
        <path d="M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z" fill="#E34F26"/>
      </svg>
    ),
    color: "#E34F26"
  },
  css: {
    component: () => (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
        <path d="M1.5 0h21l-1.91 21.563L11.977 24l-8.565-2.438L1.5 0zm17.09 4.413L5.41 4.41l.213 2.622 10.125.002-.255 2.716h-6.64l.24 2.573h6.182l-.366 3.523-2.91.804-2.956-.81-.188-2.11h-2.61l.29 3.751L12 19.351l5.379-1.443.744-8.157z" fill="#1572B6"/>
      </svg>
    ),
    color: "#1572B6"
  },
  javascript: {
    component: () => (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
        <rect width="24" height="24" fill="#F7DF1E"/>
        <path d="M22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z" fill="#323330"/>
      </svg>
    ),
    color: "#F7DF1E"
  },
  react: {
    component: () => (
      <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
        <g stroke="#61DAFB" strokeWidth="1" fill="none">
          <circle cx="12" cy="12" r="2.05" fill="#61DAFB"/>
          <ellipse cx="12" cy="12" rx="11" ry="4.2"/>
          <ellipse cx="12" cy="12" rx="11" ry="4.2" transform="rotate(60 12 12)"/>
          <ellipse cx="12" cy="12" rx="11" ry="4.2" transform="rotate(120 12 12)"/>
        </g>
      </svg>
    ),
    color: "#61DAFB"
  },
  node: {
    component: () => (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
        <path d="M11.998 24c-.321 0-.641-.084-.922-.247l-2.936-1.737c-.438-.245-.224-.332-.08-.383.585-.203.703-.25 1.328-.602.065-.037.151-.023.218.017l2.256 1.339c.082.045.198.045.275 0l8.795-5.076c.082-.047.135-.141.135-.241V6.921c0-.103-.055-.198-.137-.246l-8.791-5.072c-.081-.047-.189-.047-.273 0L2.075 6.675c-.084.048-.139.144-.139.246v10.146c0 .1.055.194.139.241l2.409 1.392c1.307.654 2.108-.116 2.108-.89V7.787c0-.142.114-.253.256-.253h1.115c.139 0 .255.112.255.253v10.021c0 1.745-.95 2.745-2.604 2.745-.508 0-.909 0-2.026-.551L1.352 18.675C.533 18.215 0 17.352 0 16.43V6.284c0-.922.533-1.786 1.352-2.245L10.147-.963c.8-.452 1.866-.452 2.657 0l8.796 5.002c.819.459 1.352 1.323 1.352 2.245v10.146c0 .922-.533 1.783-1.352 2.245l-8.796 5.078c-.28.163-.601.247-.926.247zm2.717-6.993c-3.849 0-4.654-1.766-4.654-3.246 0-.14.114-.253.256-.253h1.136c.127 0 .232.091.252.215.173 1.164.686 1.752 3.01 1.752 1.852 0 2.639-.419 2.639-1.401 0-.566-.224-1.03-3.099-1.249-2.404-.184-3.89-.768-3.89-2.689 0-1.771 1.491-2.825 3.991-2.825 2.808 0 4.199.975 4.377 3.068.007.072-.019.141-.065.193-.047.049-.111.077-.178.077h-1.14c-.119 0-.225-.083-.248-.196-.276-1.224-.944-1.616-2.746-1.616-2.023 0-2.259.705-2.259 1.234 0 .641.278.827 3.006 1.19 2.7.359 3.982.866 3.982 2.771 0 1.922-1.603 3.024-4.399 3.024z" fill="#339933"/>
      </svg>
    ),
    color: "#339933"
  },
  tailwind: {
    component: () => (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
        <path d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.337 6.182 14.976 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.337 13.382 8.976 12 6.001 12z" fill="#06B6D4"/>
      </svg>
    ),
    color: "#06B6D4"
  }
};

// --- Memoized Icon Component ---
const SkillIcon = memo(({ type }: SkillIconProps) => {
  const IconComponent = iconComponents[type]?.component;
  return IconComponent ? <IconComponent /> : null;
});
SkillIcon.displayName = "SkillIcon";

// --- Configuration for the Orbiting Skills ---
const skillsConfig: SkillConfig[] = [
  // Inner Orbit
  { 
    id: "html",
    orbitRadius: 65, 
    size: 32, 
    speed: 0.9, 
    iconType: "html", 
    phaseShift: 0, 
    glowColor: "cyan",
    label: "HTML5",
    description: "Deep expertise in semantic structures, high-accessibility layouts (WCAG), search engine optimization, and Canvas-based graphics.",
    features: ["SEO Audits & Optimization", "Semantic Markup Validation", "WCAG 2.1 AA Compliance"]
  },
  { 
    id: "css",
    orbitRadius: 65, 
    size: 32, 
    speed: 0.9, 
    iconType: "css", 
    phaseShift: (2 * Math.PI) / 3, 
    glowColor: "cyan",
    label: "CSS3",
    description: "Advanced modern styling using Grid/Flexbox layouts, fluid responsive mechanics, typography setups, and hardware-accelerated animations.",
    features: ["Grid / Flexbox Mastery", "Custom Token Variables", "Keyframe Animations"]
  },
  { 
    id: "javascript",
    orbitRadius: 65, 
    size: 32, 
    speed: 0.9, 
    iconType: "javascript", 
    phaseShift: (4 * Math.PI) / 3, 
    glowColor: "cyan",
    label: "JavaScript",
    description: "High-performance modular programming leveraging async execution, Event Loop optimization, data structures, and memory safety.",
    features: ["ES6+ Async Pipelines", "DOM Rendering Optimization", "Advanced State Patterns"]
  },
  // Outer Orbit
  { 
    id: "react",
    orbitRadius: 115, 
    size: 38, 
    speed: -0.5, 
    iconType: "react", 
    phaseShift: 0, 
    glowColor: "purple",
    label: "React 19",
    description: "Developing complex applications using Concurrent rendering, customized hooks, Server Actions, and fine-grained state management.",
    features: ["Custom Hook Architectures", "Concurrent Rendering APIs", "Server Action Frameworks"]
  },
  { 
    id: "node",
    orbitRadius: 115, 
    size: 38, 
    speed: -0.5, 
    iconType: "node", 
    phaseShift: (2 * Math.PI) / 3, 
    glowColor: "purple",
    label: "Node.js",
    description: "Building scalable, event-driven backends, robust server architectures, low-latency REST/GraphQL APIs, and secure JWT token middlewares.",
    features: ["RESTful API Endpoints", "Secure JWT Authorization", "Database ORM Tuning"]
  },
  { 
    id: "tailwind",
    orbitRadius: 115, 
    size: 38, 
    speed: -0.5, 
    iconType: "tailwind", 
    phaseShift: (4 * Math.PI) / 3, 
    glowColor: "purple",
    label: "Tailwind CSS",
    description: "Creating custom, responsive utility-first layout structures, brand system configuration, multi-theme layouts, and build footprint reduction.",
    features: ["Custom Utility Tokens", "Adaptive Prefix Structures", "Purge CSS Footprint Tuning"]
  },
];

// --- Memoized Orbiting Skill Component ---
const OrbitingSkill = memo(({ config, angle, onClick }: OrbitingSkillProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const { id, orbitRadius, size, iconType, label } = config;

  const x = Math.cos(angle) * orbitRadius;
  const y = Math.sin(angle) * orbitRadius;

  return (
    <div
      className="absolute top-1/2 left-1/2 transition-all duration-300 ease-out"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        transform: `translate(calc(${x}px - 50%), calc(${y}px - 50%))`,
        zIndex: isHovered ? 30 : 10,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        onClick(id);
      }}
    >
      <div
        className={`
          relative w-full h-full p-1.5 bg-surface-color/95 backdrop-blur-sm
          border border-border-color/60 rounded-full flex items-center justify-center
          transition-all duration-300 cursor-pointer
          ${isHovered ? "scale-115 border-accent-color shadow-lg" : "shadow-sm hover:shadow-md"}
        `}
        style={{
          boxShadow: isHovered
            ? `0 0 20px ${iconComponents[iconType]?.color}30, 0 0 40px ${iconComponents[iconType]?.color}15`
            : undefined
        }}
      >
        <SkillIcon type={iconType} />
        {isHovered && (
          <div className="absolute -bottom-7 left-1/2 -translate-x-1/2 px-1.5 py-0.5 bg-bg-color/95 border border-border-color/80 rounded text-[9px] font-mono font-bold text-primary-text-color whitespace-nowrap pointer-events-none z-40">
            {label}
          </div>
        )}
      </div>
    </div>
  );
});
OrbitingSkill.displayName = "OrbitingSkill";

// --- Optimized Orbit Path Component ---
const GlowingOrbitPath = memo(({ radius, glowColor = "cyan", animationDelay = 0 }: GlowingOrbitPathProps) => {
  const { activeThemeId } = useTheme();

  const getGlowColors = (color: "cyan" | "purple") => {
    if (activeThemeId === "luxury") {
      return {
        primary: "rgba(217, 119, 6, 0.22)", // Gold/Amber
        secondary: "rgba(217, 119, 6, 0.08)",
        border: "rgba(217, 119, 6, 0.15)"
      };
    }
    if (activeThemeId === "light") {
      return {
        primary: "rgba(79, 70, 229, 0.12)", // Indigo
        secondary: "rgba(79, 70, 229, 0.04)",
        border: "rgba(79, 70, 229, 0.08)"
      };
    }
    if (activeThemeId === "cyberpunk") {
      return color === "cyan" ? {
        primary: "rgba(6, 182, 212, 0.28)",
        secondary: "rgba(6, 182, 212, 0.08)",
        border: "rgba(6, 182, 212, 0.15)"
      } : {
        primary: "rgba(217, 70, 239, 0.28)", // Fuchsia
        secondary: "rgba(217, 70, 239, 0.08)",
        border: "rgba(217, 70, 239, 0.15)"
      };
    }
    // Default / Dark Theme
    return color === "cyan" ? {
      primary: "rgba(6, 182, 212, 0.22)",
      secondary: "rgba(6, 182, 212, 0.06)",
      border: "rgba(6, 182, 212, 0.12)"
    } : {
      primary: "rgba(99, 102, 241, 0.22)", // Indigo
      secondary: "rgba(99, 102, 241, 0.06)",
      border: "rgba(99, 102, 241, 0.12)"
    };
  };

  const colors = getGlowColors(glowColor);

  return (
    <div
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
      style={{
        width: `${radius * 2}px`,
        height: `${radius * 2}px`,
      }}
    >
      {/* Glowing background */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle, transparent 40%, ${colors.secondary} 75%, ${colors.primary} 100%)`,
          boxShadow: `0 0 45px ${colors.secondary}, inset 0 0 45px ${colors.secondary}`,
          animation: "pulse 4s ease-in-out infinite",
          animationDelay: `${animationDelay}s`,
        }}
      />

      {/* Static ring for depth */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          border: `1px solid ${colors.border}`,
          boxShadow: `inset 0 0 12px ${colors.secondary}`,
        }}
      />
    </div>
  );
});
GlowingOrbitPath.displayName = "GlowingOrbitPath";

// --- Main OrbitingSkills Component ---
export default function OrbitingSkills() {
  const [time, setTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);

  useEffect(() => {
    if (isPaused || selectedSkillId) return;

    let animationFrameId: number;
    let lastTime = performance.now();

    const animate = (currentTime: number) => {
      const deltaTime = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      setTime(prevTime => prevTime + deltaTime);
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPaused, selectedSkillId]);

  const orbitConfigs: Array<{ radius: number; glowColor: GlowColor; delay: number }> = [
    { radius: 65, glowColor: "cyan", delay: 0 },
    { radius: 115, glowColor: "purple", delay: 1.5 }
  ];

  const selectedSkill = skillsConfig.find((s) => s.id === selectedSkillId);

  return (
    <div 
      className="relative w-[280px] h-[280px] sm:w-[320px] sm:h-[320px] flex items-center justify-center select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Central "Code" Icon with dynamic theme-aware glow */}
      <div className="w-16 h-16 bg-gradient-to-br from-surface-color to-bg-color border border-border-color rounded-full flex items-center justify-center z-20 relative shadow-lg">
        <div className="absolute inset-0 rounded-full bg-accent-color/10 blur-md animate-pulse"></div>
        <div className="relative z-10">
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width="26" 
            height="26" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            className="text-accent-color"
          >
            <polyline points="16 18 22 12 16 6"></polyline>
            <polyline points="8 6 2 12 8 18"></polyline>
          </svg>
        </div>
      </div>

      {/* Render glowing orbit paths */}
      {orbitConfigs.map((config) => (
        <GlowingOrbitPath
          key={`path-${config.radius}`}
          radius={config.radius}
          glowColor={config.glowColor}
          animationDelay={config.delay}
        />
      ))}

      {/* Render orbiting skill icons */}
      {skillsConfig.map((config) => {
        const angle = time * config.speed + (config.phaseShift || 0);
        return (
          <OrbitingSkill
            key={config.id}
            config={config}
            angle={angle}
            onClick={(id) => setSelectedSkillId(id)}
          />
        );
      })}

      {/* Details Card Overlay when clicked */}
      <AnimatePresence>
        {selectedSkill && (
          <motion.div
            initial={{ opacity: 0, scale: 0.93 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.93 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="absolute inset-0 z-30 bg-surface-color/98 backdrop-blur-md border border-border-color p-5 flex flex-col justify-between text-left"
            style={{
              borderRadius: "var(--radius-card)"
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 p-1 bg-bg-color border border-border-color rounded-full flex items-center justify-center">
                  <SkillIcon type={selectedSkill.iconType} />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-display font-bold text-primary-text-color leading-tight">
                    {selectedSkill.label}
                  </h4>
                  <span className="text-[8px] font-mono font-bold tracking-wider uppercase text-accent-color">
                    Expertise Details
                  </span>
                </div>
              </div>
              
              <button
                onClick={() => setSelectedSkillId(null)}
                className="p-1 rounded-full border border-border-color hover:border-accent-color text-secondary-text-color hover:text-accent-color transition-all duration-200"
              >
                <X size={12} />
              </button>
            </div>

            {/* Description */}
            <div className="my-2">
              <p className="text-[10.5px] sm:text-[11px] leading-relaxed text-secondary-text-color font-light">
                {selectedSkill.description}
              </p>
            </div>

            {/* Capabilities / Features */}
            <div className="space-y-1.5 border-t border-border-color/60 pt-2">
              <span className="block text-[7.5px] font-mono uppercase tracking-wider text-secondary-text-color/70 font-bold">
                Professional Focus
              </span>
              <ul className="space-y-1">
                {selectedSkill.features.map((feat, idx) => (
                  <li key={idx} className="flex items-center gap-1.5 text-[9.5px] text-primary-text-color font-medium">
                    <CheckCircle size={9} className="text-accent-color shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA Close Area */}
            <div className="flex items-center justify-between border-t border-border-color/60 pt-2 mt-1">
              <span className="text-[7.5px] font-mono text-secondary-text-color/65">
                Click elsewhere to close
              </span>
              <button
                onClick={() => setSelectedSkillId(null)}
                className="text-[8.5px] font-mono font-bold uppercase text-accent-color hover:text-accent-hover-color transition-colors duration-200"
              >
                Close Details
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
