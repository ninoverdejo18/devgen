import React, { useState } from "react";
import { ArrowRight, ArrowLeft, Send, Sparkles, Terminal, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../themes/ThemeProvider";
import { addLead } from "../utils/leads";

interface ClosingCTAProps {
  formRef: React.RefObject<HTMLDivElement | null>;
}

export default function ClosingCTA({ formRef }: ClosingCTAProps) {
  const { currentTheme, activeThemeId } = useTheme();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [projectType, setProjectType] = useState<string>("Web Platform");
  const [budget, setBudget] = useState<string>("$25,000 – $50,000");
  const [email, setEmail] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [createdLead, setCreatedLead] = useState<any>(null);

  const projectOptions = [
    { label: "Web Platform", desc: "Next.js & API backend" },
    { label: "Desktop App", desc: "Native macOS & Windows" },
    { label: "Cloud & API", desc: "Serverless orchestration" },
    { label: "Custom System", desc: "Complex tailored code" },
  ];

  const budgetOptions = [
    { label: "$10,000 – $25,000", desc: "MVP / Beta systems" },
    { label: "$25,000 – $50,000", desc: "Scale production builds" },
    { label: "$50,000 – $100,000", desc: "Full-scale enterprise systems" },
    { label: "$100,000+", desc: "Bespoke system suites" },
  ];

  const handleNextStep = () => {
    if (step === 1) {
      if (!projectType) {
        setErrorMsg("Please select a project type.");
        return;
      }
      setErrorMsg("");
      setStep(2);
    }
  };

  const handlePrevStep = () => {
    setStep(1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Please enter your name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    setErrorMsg("");
    const lead = addLead({
      name,
      email,
      projectType,
      budget,
      notes: ""
    });
    setCreatedLead(lead);
    setStep(3); // Render JSON/Terminal compile success block
  };

  return (
    <section 
      ref={formRef} 
      id="contact" 
      className="relative overflow-hidden bg-bg-color text-primary-text-color py-20 md:py-28 border-b border-border-color transition-colors duration-400"
    >
      {/* Dynamic Grid Background Overlay */}
      <div className="absolute inset-0 z-0 opacity-5 pointer-events-none" style={{
        backgroundImage: "linear-gradient(var(--border-color) 1px, transparent 1px), linear-gradient(90deg, var(--border-color) 1px, transparent 1px)",
        backgroundSize: "40px 40px"
      }}></div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Striking Headline Copy */}
          <div className="lg:col-span-5 text-left">
            <h2 
              className="text-4xl sm:text-5xl font-bold tracking-tight text-primary-text-color leading-tight"
              style={{ 
                fontFamily: "var(--font-heading)",
                letterSpacing: currentTheme.typography.letterSpacingHeading,
                textTransform: currentTheme.typography.uppercaseHeadings ? "uppercase" : "none",
              }}
            >
              Ready to build <br />
              something <span className={`${activeThemeId === "light" ? "text-purple-600" : "text-sky-400"} font-bold`}>undeniable?</span>
            </h2>
            <p className="mt-6 text-sm text-secondary-text-color font-light leading-relaxed max-w-md">
              Secure an elite engineering squad. Fill out our lightweight structural scope selector to instantly queue your project requirements into our compile pipeline.
            </p>

            {/* Quick trust metrics */}
            <div className="mt-10 pt-8 border-t border-border-color grid grid-cols-2 gap-6">
              <div>
                <span className="block font-mono text-base text-accent-color font-bold">48 Hours</span>
                <span className="block text-[10px] text-secondary-text-color font-bold mt-1 uppercase tracking-wider">Proposal Response</span>
              </div>
              <div>
                <span className="block font-mono text-base text-accent-color font-bold">100%</span>
                <span className="block text-[10px] text-secondary-text-color font-bold mt-1 uppercase tracking-wider">SLA Availability</span>
              </div>
            </div>
          </div>

          {/* Right Column: 2-Step Interactive Micro-Form */}
          <div className="lg:col-span-7">
            <div 
              className="bg-surface-color border border-border-color p-6 sm:p-10 shadow-2xl relative overflow-hidden"
              style={{
                borderRadius: "var(--radius-card)"
              }}
            >
              
              {/* Header Status bar */}
              <div className="flex items-center justify-between pb-6 border-b border-border-color/60 mb-6 font-sans text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-primary-text-color font-bold uppercase tracking-widest font-mono text-[9px]">Contact Scope</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: step >= 1 ? "var(--accent-color)" : "var(--border-color)" }}></span>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: step >= 2 ? "var(--accent-color)" : "var(--border-color)" }}></span>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: step === 3 ? "#10B981" : "var(--border-color)" }}></span>
                  <span className="text-secondary-text-color font-mono text-[9px] font-bold ml-1.5 uppercase">STEP {step === 3 ? "✓" : step} / 2</span>
                </div>
              </div>

              {errorMsg && (
                <div className="mb-4 rounded bg-red-950/40 border border-red-900/50 p-3 text-left font-mono text-[10px] text-red-400 font-semibold">
                  ⚠️ Error: {errorMsg}
                </div>
              )}

              <AnimatePresence mode="wait">
                {/* Step 1: Project Type Selection */}
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}
                    className="text-left"
                  >
                    <label className="block font-sans text-xs font-bold text-primary-text-color mb-4 uppercase tracking-wider">
                      Select project core specification:
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {projectOptions.map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => setProjectType(opt.label)}
                          className="p-4 border text-left transition-all duration-300 focus:outline-none cursor-pointer"
                          style={{
                            borderRadius: "var(--radius-button)",
                            borderColor: projectType === opt.label ? "var(--accent-color)" : "var(--border-color)",
                            backgroundColor: projectType === opt.label ? "var(--accent-color-10, rgba(15, 23, 42, 0.08))" : "var(--bg-color)"
                          }}
                        >
                          <span className="block font-sans text-xs font-bold text-primary-text-color">{opt.label}</span>
                          <span className="block font-mono text-[8px] text-secondary-text-color mt-1 uppercase font-bold">{opt.desc}</span>
                        </button>
                      ))}
                    </div>

                    <div className="mt-8 flex justify-end">
                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="group flex items-center gap-1.5 bg-accent-color text-background-color font-bold text-xs uppercase tracking-widest px-6 py-3.5 transition-all hover:bg-accent-hover-color active:scale-98 cursor-pointer shadow-theme-button"
                        style={{
                          borderRadius: "var(--radius-button)",
                          fontFamily: "var(--font-heading)"
                        }}
                      >
                        Continue to Budget
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Step 2: Budget & Contact Information */}
                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}
                    className="text-left"
                  >
                    <form onSubmit={handleSubmit}>
                      
                      {/* Budget Selector */}
                      <label className="block font-sans text-xs font-bold text-primary-text-color mb-3 uppercase tracking-wider">
                        Allocated Project Budget:
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                        {budgetOptions.map((opt) => (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() => setBudget(opt.label)}
                            className="p-3.5 border text-left transition-all duration-300 focus:outline-none cursor-pointer"
                            style={{
                              borderRadius: "var(--radius-button)",
                              borderColor: budget === opt.label ? "var(--accent-color)" : "var(--border-color)",
                              backgroundColor: budget === opt.label ? "var(--accent-color-10, rgba(15, 23, 42, 0.08))" : "var(--bg-color)"
                            }}
                          >
                            <span className="block font-sans text-xs font-bold text-primary-text-color">{opt.label}</span>
                            <span className="block font-mono text-[8px] text-secondary-text-color mt-1 uppercase font-bold">{opt.desc}</span>
                          </button>
                        ))}
                      </div>

                      {/* Contact Fields */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                        <div>
                          <label className="block font-mono text-[9px] font-bold uppercase tracking-widest text-secondary-text-color mb-1.5">
                            YOUR NAME
                          </label>
                          <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Sarah Jenkins"
                            className="w-full bg-bg-color border border-border-color px-4 py-3 text-xs text-primary-text-color placeholder-secondary-text-color/50 focus:border-accent-color focus:ring-1 focus:ring-accent-color/50 focus:outline-none transition-colors"
                            style={{
                              borderRadius: "var(--radius-button)"
                            }}
                            required
                          />
                        </div>
                        <div>
                          <label className="block font-mono text-[9px] font-bold uppercase tracking-widest text-secondary-text-color mb-1.5">
                            EMAIL ADDRESS
                          </label>
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="sarah@finlysaas.com"
                            className="w-full bg-bg-color border border-border-color px-4 py-3 text-xs text-primary-text-color placeholder-secondary-text-color/50 focus:border-accent-color focus:ring-1 focus:ring-accent-color/50 focus:outline-none transition-colors"
                            style={{
                              borderRadius: "var(--radius-button)"
                            }}
                            required
                          />
                        </div>
                      </div>

                      {/* Bottom navigation */}
                      <div className="flex items-center justify-between border-t border-border-color pt-6 mt-8">
                        <button
                          type="button"
                          onClick={handlePrevStep}
                          className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-secondary-text-color hover:text-accent-color transition-colors focus:outline-none cursor-pointer font-bold"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" /> Back
                        </button>

                        <button
                          type="submit"
                          className="group flex items-center gap-2 bg-accent-color text-background-color font-bold text-xs uppercase tracking-widest px-6 py-3.5 transition-all hover:bg-accent-hover-color active:scale-98 cursor-pointer shadow-theme-button"
                          style={{
                            borderRadius: "var(--radius-button)",
                            fontFamily: "var(--font-heading)"
                          }}
                        >
                          Send Message
                          <Send className="h-4 w-4" />
                        </button>
                      </div>

                    </form>
                  </motion.div>
                )}

                {/* Step 3: Submission Success Compile Terminal */}
                {step === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                    className="text-left font-mono text-[10px]"
                  >
                    <div className="rounded-xl border border-emerald-900 bg-emerald-950/20 p-5 mb-6 text-emerald-400 flex items-start gap-3.5">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-900 shrink-0 mt-0.5">
                        <Check className="h-4 w-4 text-emerald-100" />
                      </div>
                      <div>
                        <h4 className="font-sans text-xs font-bold text-white mb-1">Message Sent Successfully</h4>
                        <p className="text-[10px] text-emerald-300/80 font-light leading-relaxed">
                          Your project specification block has been verified. Our lead software architect will review the schema and reply to <strong className="text-white font-bold">{email}</strong> within 24 working hours.
                        </p>
                      </div>
                    </div>

                     {/* Compiled Payload Terminal */}
                    <div className="rounded-lg border border-border-color bg-bg-color p-4 transition-colors">
                      <div className="flex items-center justify-between border-b border-border-color pb-2 mb-3 text-[9px] text-secondary-text-color font-bold">
                        <span>Project Manifest</span>
                        <span className="text-accent-color uppercase tracking-wider">Status: Sent</span>
                      </div>
                      
                      <pre className="text-accent-color leading-relaxed overflow-x-auto font-mono text-[9px] font-bold">
                        <code>{createdLead ? JSON.stringify({
                          id: createdLead.id,
                          client_name: createdLead.name,
                          contact_endpoint: createdLead.email,
                          specification_tier: createdLead.projectType,
                          allocated_budget: createdLead.budget,
                          timestamp: createdLead.timestamp,
                          checksum: createdLead.checksum,
                          queue_priority: createdLead.queuePriority
                        }, null, 2) : `{
  "client_name": "${name}",
  "contact_endpoint": "${email}",
  "specification_tier": "${projectType}",
  "allocated_budget": "${budget}",
  "timestamp": "${new Date().toISOString()}",
  "checksum": "sha256_df78b8a923fc7b4",
  "queue_priority": "A1_HIGH_SPEED"
}`}</code>
                      </pre>
                    </div>

                    <div className="mt-6 flex justify-center">
                      <button
                        type="button"
                        onClick={() => {
                          setName("");
                          setEmail("");
                          setStep(1);
                        }}
                        className="text-secondary-text-color hover:text-accent-color underline font-bold text-[9px] uppercase tracking-widest focus:outline-none cursor-pointer"
                      >
                        Start Over
                      </button>
                    </div>
                  </motion.div>
                )}

              </AnimatePresence>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
