import React, { useState } from "react";
import { Hammer, Palette, Code, Layers, FileCode, CheckCircle, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../themes/ThemeProvider";

const wireframeImg = "/src/assets/images/methodology_wireframe_1783773900721.jpg";
const uiDesignImg = "/src/assets/images/methodology_uidesign_1783773914640.jpg";
const codeImg = "/src/assets/images/methodology_code_1783773928518.jpg";

type TabId = "wireframe" | "uidesign" | "code";

export default function InteractiveShowcase() {
  const { currentTheme, activeThemeId } = useTheme();
  const [activeTab, setActiveTab] = useState<TabId>("uidesign");
  const [coords, setCoords] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setCoords({ x, y });
  };

  // Project mockup content
  const sampleCard = {
    title: "Vessel AI Portfolio Engine",
    subtitle: "Real-time Autonomous Asset Allocation",
    metricValue: "$1,482,904.22",
    metricChange: "+24.8% vs last epoch",
    healthScore: "99.8%",
  };

  const codeString = `import React from 'react';
import { Sparkles, ArrowUpRight } from 'lucide-react';

interface PortfolioWidgetProps {
  title: string;
  metric: string;
  change: string;
}

export function PortfolioWidget({ title, metric, change }: PortfolioWidgetProps) {
  return (
    <div className="rounded-xl border border-neutral-900 bg-[#0B0C10] p-6 text-white">
      <div className="flex justify-between items-center">
        <span className="font-mono text-[9px] text-indigo-400">ENGINE // RUNNING</span>
        <Sparkles className="h-4 w-4 text-emerald-400 animate-pulse" />
      </div>
      <h3 className="mt-4 font-sans text-lg font-bold tracking-tight">{title}</h3>
      <div className="mt-6 flex items-baseline gap-2">
        <span className="font-sans text-2xl font-extrabold">{metric}</span>
        <span className="font-mono text-xs text-emerald-400 font-semibold">{change}</span>
      </div>
      <button className="mt-6 w-full flex items-center justify-center gap-1.5 rounded bg-white py-2.5 text-xs font-semibold text-black uppercase hover:bg-neutral-100">
        Sync Cluster <ArrowUpRight className="h-3 w-3" />
      </button>
    </div>
  );
}`;

  return (
    <section id="how-we-work" className="bg-bg-color py-20 md:py-28 border-b border-border-color transition-colors duration-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-left mb-16">
          <h2 
            className="text-3xl font-bold tracking-tight text-primary-text-color sm:text-4xl max-w-2xl"
            style={{ 
              fontFamily: "var(--font-heading)",
              letterSpacing: currentTheme.typography.letterSpacingHeading,
              textTransform: currentTheme.typography.uppercaseHeadings ? "uppercase" : "none",
            }}
          >
            Our Work Methodology
          </h2>
          <p className="mt-3 font-sans text-sm text-secondary-text-color max-w-xl font-light leading-relaxed">
            Witness the evolutionary stages of our components. We bridge the gap from conceptual skeletal blueprint to pixel-perfect layouts, and down to optimized source code.
          </p>
        </div>

        {/* Split Screen Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Side: Clickable Tab Triggers */}
          <div className="lg:col-span-5 flex flex-col gap-4 text-left">
            
            {/* Tab 1: Wireframe */}
            <button
              onClick={() => setActiveTab("wireframe")}
              className={`group flex items-start gap-4 border p-5 text-left transition-all duration-300 focus:outline-none cursor-pointer ${
                activeTab === "wireframe"
                  ? "border-accent-color bg-surface-color shadow-theme-card"
                  : "border-border-color/40 bg-surface-color/10 hover:border-border-color/80"
              }`}
              style={{
                borderRadius: "var(--radius-card)"
              }}
            >
              <div 
                className={`mt-0.5 p-2.5 transition-colors ${
                  activeTab === "wireframe" ? "bg-accent-color text-background-color" : "bg-bg-color text-secondary-text-color border border-border-color/40"
                }`}
                style={{ borderRadius: "var(--radius-button)" }}
              >
                <Hammer className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-primary-text-color">
                  [Wireframe] Raw UX Skeleton
                </h3>
                <p className="mt-1 text-xs text-secondary-text-color font-light leading-relaxed">
                  We define layouts using strict geometric blueprints, structural padding coordinates, and user flow boundaries first.
                </p>
              </div>
            </button>

            {/* Tab 2: UI Design */}
            <button
              onClick={() => setActiveTab("uidesign")}
              className={`group flex items-start gap-4 border p-5 text-left transition-all duration-300 focus:outline-none cursor-pointer ${
                activeTab === "uidesign"
                  ? "border-accent-color bg-surface-color shadow-theme-card"
                  : "border-border-color/40 bg-surface-color/10 hover:border-border-color/80"
              }`}
              style={{
                borderRadius: "var(--radius-card)"
              }}
            >
              <div 
                className={`mt-0.5 p-2.5 transition-colors ${
                  activeTab === "uidesign" ? "bg-accent-color text-background-color" : "bg-bg-color text-secondary-text-color border border-border-color/40"
                }`}
                style={{ borderRadius: "var(--radius-button)" }}
              >
                <Palette className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-primary-text-color">
                  [UI Design] Pixel-Perfect Fidelity
                </h3>
                <p className="mt-1 text-xs text-secondary-text-color font-light leading-relaxed">
                  We render premium aesthetics with balanced negative space, high contrast, typography pairings, and micro-interactions.
                </p>
              </div>
            </button>

            {/* Tab 3: Production Code */}
            <button
              onClick={() => setActiveTab("code")}
              className={`group flex items-start gap-4 border p-5 text-left transition-all duration-300 focus:outline-none cursor-pointer ${
                activeTab === "code"
                  ? "border-accent-color bg-surface-color shadow-theme-card"
                  : "border-border-color/40 bg-surface-color/10 hover:border-border-color/80"
              }`}
              style={{
                borderRadius: "var(--radius-card)"
              }}
            >
              <div 
                className={`mt-0.5 p-2.5 transition-colors ${
                  activeTab === "code" ? "bg-accent-color text-background-color" : "bg-bg-color text-secondary-text-color border border-border-color/40"
                }`}
                style={{ borderRadius: "var(--radius-button)" }}
              >
                <Code className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-primary-text-color">
                  [Production Code] Compiled Code Block
                </h3>
                <p className="mt-1 text-xs text-secondary-text-color font-light leading-relaxed">
                  We handcraft semantic React/Swift components, optimized for blazing load speeds, accessible hierarchies, and type safety.
                </p>
              </div>
            </button>

          </div>

          {/* Right Side: Dynamic Display Panel */}
          <div 
            className="lg:col-span-7 w-full h-[440px] flex items-center justify-center rounded-2xl bg-surface-color relative shadow-sm overflow-hidden transition-colors duration-400 cursor-crosshair"
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {/* Interactive HUD Overlay */}
            {isHovered && (
              <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
                {/* Vertical Crosshair Line */}
                <div 
                  className="absolute top-0 bottom-0 w-px bg-accent-color/30 transition-all duration-75"
                  style={{ left: `${coords.x}%` }}
                />
                {/* Horizontal Crosshair Line */}
                <div 
                  className="absolute left-0 right-0 h-px bg-accent-color/30 transition-all duration-75"
                  style={{ top: `${coords.y}%` }}
                />
              </div>
            )}
            
            <AnimatePresence mode="wait">
              
              {/* Tab 1 Display: Raw UX Wireframe */}
              {activeTab === "wireframe" && (
                <motion.div
                  key="wireframe"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full relative overflow-hidden"
                >
                  <img
                    src={wireframeImg}
                    alt="Wireframe design phase mockup"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                    style={{
                      transform: isHovered ? "scale(1.2)" : "scale(1)",
                      transformOrigin: `${coords.x}% ${coords.y}%`,
                      transition: isHovered ? "transform 0.08s ease-out" : "transform 0.3s ease-out"
                    }}
                  />
                </motion.div>
              )}

              {/* Tab 2 Display: High-Fidelity UI Design */}
              {activeTab === "uidesign" && (
                <motion.div
                  key="uidesign"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full relative overflow-hidden"
                >
                  <img
                    src={uiDesignImg}
                    alt="High-fidelity UI design mockup"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                    style={{
                      transform: isHovered ? "scale(1.2)" : "scale(1)",
                      transformOrigin: `${coords.x}% ${coords.y}%`,
                      transition: isHovered ? "transform 0.08s ease-out" : "transform 0.3s ease-out"
                    }}
                  />
                </motion.div>
              )}

              {/* Tab 3 Display: Syntax-Highlighted React Code */}
              {activeTab === "code" && (
                <motion.div
                  key="code"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full relative overflow-hidden"
                >
                  <img
                    src={codeImg}
                    alt="Production code snippet phase"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                    style={{
                      transform: isHovered ? "scale(1.2)" : "scale(1)",
                      transformOrigin: `${coords.x}% ${coords.y}%`,
                      transition: isHovered ? "transform 0.08s ease-out" : "transform 0.3s ease-out"
                    }}
                  />
                </motion.div>
              )}

            </AnimatePresence>

          </div>

        </div>

      </div>
    </section>
  );
}
