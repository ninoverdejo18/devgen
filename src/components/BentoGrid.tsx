import React, { useState, useEffect } from "react";
import { Laptop, Smartphone, CloudLightning, RefreshCw, Layers, Sparkles, ChevronRight, Check, Lock, Unlock, ShieldCheck, Activity, Wifi, Battery } from "lucide-react";
import { motion } from "motion/react";
import { useTheme } from "../themes/ThemeProvider";
import OrbitingSkills from "./OrbitingSkills";

const phoneMockupImg = "/src/assets/images/phone_mock_dashboard_1783514676736.jpg";

export default function BentoGrid() {
  const { currentTheme, activeThemeId } = useTheme();

  // Live states for our interactive mockups
  const [activeMetric, setActiveMetric] = useState("RPM");
  const [phoneTab, setPhoneTab] = useState("Home");
  const [requests, setRequests] = useState(254);
  const [responseTimes, setResponseTimes] = useState<number[]>([23, 21, 19, 22, 18, 16, 17, 19, 14, 15, 12]);

  // Phone interactive states
  const [pin, setPin] = useState("");
  const [isVaultLocked, setIsVaultLocked] = useState(true);
  const [shake, setShake] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanSuccess, setScanSuccess] = useState(false);
  const [phoneBalance, setPhoneBalance] = useState(18452.90);
  const [isPhoneRefreshing, setIsPhoneRefreshing] = useState(false);

  // Keypad helper
  const handleKeypadPress = (num: string) => {
    if (!isVaultLocked) return;
    if (pin.length < 4) {
      const nextPin = pin + num;
      setPin(nextPin);
      if (nextPin.length === 4) {
        setTimeout(() => {
          if (nextPin === "1337") {
            setIsVaultLocked(false);
          } else {
            setShake(true);
            setTimeout(() => setShake(false), 500);
            setPin("");
          }
        }, 300);
      }
    }
  };

  // Refresh balance animation
  const refreshPhoneBalance = () => {
    if (isPhoneRefreshing) return;
    setIsPhoneRefreshing(true);
    setTimeout(() => {
      setPhoneBalance((prev) => prev + (Math.random() * 200 - 100));
      setIsPhoneRefreshing(false);
    }, 1000);
  };

  // Scanner sweep simulation effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isScanning) {
      setScanProgress(0);
      interval = setInterval(() => {
        setScanProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsScanning(false);
            setScanSuccess(true);
            return 100;
          }
          return prev + 10;
        });
      }, 150);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isScanning]);

  // Simulate real-time metric stream for Web Box
  useEffect(() => {
    const interval = setInterval(() => {
      setRequests((prev) => prev + Math.floor(Math.random() * 5) - 1);
      setResponseTimes((prev) => {
        const next = [...prev.slice(1), Math.floor(Math.random() * 10) + 10];
        return next;
      });
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="services" className="bg-bg-color py-20 md:py-28 border-b border-border-color transition-colors duration-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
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
              Our Engineering Services
            </h2>
            <p className="font-sans text-xs sm:text-sm text-secondary-text-color max-w-2xl text-left font-light leading-relaxed mt-4">
              Asymmetric system architectures engineered for high-throughput desktop applications, fluid client interfaces, and zero-latency cloud backends.
            </p>
          </div>
        </div>

        {/* Bento Grid Container */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[minmax(320px,_auto)]">
          
          {/* Box 1 (Wide): Full-Stack Web Engineering */}
          <div 
            className="md:col-span-2 border border-border-color bg-surface-color p-6 sm:p-8 flex flex-col lg:flex-row lg:items-start items-center justify-between gap-8 overflow-hidden relative group transition-all duration-300 shadow-theme-card hover:shadow-theme-card-hover"
            style={{
              borderRadius: "var(--radius-card)"
            }}
          >
            
            <div className="max-w-md text-left z-10 flex-1">
              <div 
                className="inline-flex h-9 w-9 items-center justify-center bg-accent-color text-background-color mb-5 transition-colors duration-300"
                style={{ borderRadius: "var(--radius-button)" }}
              >
                <Laptop className="h-4.5 w-4.5" />
              </div>
              <h3 className="font-display text-xl font-bold tracking-tight text-primary-text-color">
                Full-Stack Web Engineering
              </h3>
              <p className="mt-2 text-xs text-secondary-text-color font-light leading-relaxed">
                Hyper-optimized desktop platforms designed with SSR/ISR static generation, custom client bundles, and reactive real-time databases for continuous delivery.
              </p>
              
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 font-mono text-[10px] text-secondary-text-color uppercase tracking-wide">
                <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-accent-color" /> Next.js / React 19</li>
                <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-accent-color" /> Node & Express API</li>
                <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-accent-color" /> Rust-Core WASM</li>
                <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-accent-color" /> Tailwind-Compiled</li>
              </ul>
            </div>

            {/* Interactive Orbiting Skills visual display */}
            <div className="flex-1 w-full max-w-[320px] h-[320px] flex items-center justify-center relative z-10 shrink-0 mx-auto lg:mx-0">
              <OrbitingSkills />
            </div>

          </div>

          {/* Box 2 (Tall): Mobile App Development */}
          <div 
            className="md:row-span-2 border border-border-color bg-surface-color p-6 sm:p-8 flex flex-col justify-between overflow-hidden relative group transition-all duration-300 shadow-theme-card hover:shadow-theme-card-hover"
            style={{
              borderRadius: "var(--radius-card)"
            }}
          >
            
            <div className="text-left z-10">
              <div 
                className="inline-flex h-9 w-9 items-center justify-center bg-accent-color text-background-color mb-5 transition-colors duration-300"
                style={{ borderRadius: "var(--radius-button)" }}
              >
                <Smartphone className="h-4.5 w-4.5" />
              </div>
              <h3 className="font-display text-xl font-bold tracking-tight text-primary-text-color">
                Cross-Platform Engineering
              </h3>
              <p className="mt-2 text-xs text-secondary-text-color font-light leading-relaxed">
                Beautiful, high-fidelity responsive applications compiled for seamless cross-device synchronization, offline capabilities, and instant loading speeds.
              </p>
            </div>

            {/* Elegant Phone Device Frame */}
            <div className="mt-8 mx-auto w-full max-w-[280px] md:max-w-[300px] border-glow-wrapper rounded-[30px] bg-primary-text-color relative shadow-2xl aspect-[9/18]">
              {/* Rotating glow bg */}
              <div className="border-glow-element rounded-[30px]" />
              
              {/* Phone Content Frame with border mask padding */}
              <div className="border-glow-content bg-neutral-950 rounded-[28px] p-0.5 h-full w-full relative overflow-hidden flex flex-col">
                {/* Backing Graphic (Provides realistic background) */}
                <div className="absolute inset-0 z-0 opacity-20 mix-blend-lighten pointer-events-none">
                  <img
                    src={phoneMockupImg}
                    alt=""
                    className="w-full h-full object-cover rounded-[27px]"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Subtle glass reflection overlay */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent z-30 pointer-events-none" />

                {/* Foreground Interactive Content */}
                <div className="h-full relative z-10 p-4 pt-7 flex flex-col justify-between text-left rounded-[26px] overflow-hidden text-neutral-200">
                  {/* Status Bar */}
                  <div className="flex items-center justify-between text-[10px] font-mono font-medium text-neutral-400 mb-3">
                    <span>09:41</span>
                    {/* Dynamic Island Notch */}
                    <div className="w-18 h-4.5 bg-black rounded-full flex items-center justify-between px-2 py-0.5">
                      <span className="h-1.5 w-1.5 bg-accent-color rounded-full animate-ping"></span>
                      <span className="h-0.5 w-0.5 bg-neutral-700 rounded-full"></span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Wifi className="h-3 w-3 text-neutral-400" />
                      <Battery className="h-3.5 w-3.5 text-neutral-400" />
                    </div>
                  </div>

                  {/* Screen Content area */}
                  <div className="flex-1 flex flex-col overflow-hidden justify-center py-2">
                    {phoneTab === "Home" && (
                      <div className="flex-grow flex flex-col justify-between">
                        <div>
                          <span className="text-[8.5px] font-mono text-accent-color uppercase tracking-wider block font-bold">Operator Dashboard</span>
                          <h4 className="text-base font-bold text-white tracking-tight mt-0.5">Aura Cluster Alpha</h4>
                        </div>

                        {/* Interactive Balance Card */}
                        <div className="bg-neutral-900/80 border border-neutral-850 rounded-xl p-3 my-3 backdrop-blur-sm relative overflow-hidden">
                          <div className="flex justify-between items-center">
                            <span className="text-[8px] font-mono text-neutral-400 uppercase tracking-wider">Secured Vault Value</span>
                            <button 
                              onClick={refreshPhoneBalance}
                              className={`p-1.5 rounded-full bg-neutral-800 hover:bg-neutral-700 transition-colors text-neutral-300 ${isPhoneRefreshing ? "animate-spin text-accent-color" : ""}`}
                            >
                              <RefreshCw className="h-3 w-3" />
                            </button>
                          </div>
                          <div className="mt-1.5 font-sans text-lg font-extrabold text-white flex items-baseline gap-1">
                            <span>${phoneBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                          </div>
                          <span className="text-[8px] text-emerald-400 font-mono font-bold block mt-1.5">
                            ▲ +8.23% network yield
                          </span>
                        </div>

                        {/* Micro-feed */}
                        <div className="space-y-2 mt-2">
                          <span className="text-[8px] font-mono text-neutral-400 uppercase tracking-widest block font-bold">Node Logs</span>
                          <div className="flex items-center justify-between text-[8px] border-b border-neutral-900 pb-1.5">
                            <span className="font-sans text-neutral-300">Vercel Edge deploy</span>
                            <span className="font-mono text-emerald-400 font-bold">OK</span>
                          </div>
                          <div className="flex items-center justify-between text-[8px] border-b border-neutral-900 pb-1.5">
                            <span className="font-sans text-neutral-300">API latency sync</span>
                            <span className="font-mono text-accent-color font-bold">12ms</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {phoneTab === "Scan" && (
                      <div className="flex-grow flex flex-col justify-between items-center text-center py-2">
                        <div>
                          <span className="text-[8.5px] font-mono text-accent-color uppercase tracking-wider block font-bold">Security Terminal</span>
                          <h4 className="text-sm font-bold text-white mt-0.5">Biometric Sweep</h4>
                        </div>

                        {/* Animated Scanner */}
                        <div className="relative my-4 flex items-center justify-center">
                          <div className="absolute inset-0 bg-accent-color/5 rounded-full animate-ping pointer-events-none" />
                          <button
                            onClick={() => {
                              if (!isScanning) {
                                setScanSuccess(false);
                                setIsScanning(true);
                              }
                            }}
                            className={`h-20 w-20 rounded-full border border-neutral-800 flex flex-col items-center justify-center transition-all bg-neutral-900/90 relative overflow-hidden group ${isScanning ? 'border-accent-color/50 shadow-[0_0_15px_rgba(var(--accent-color-rgb),0.3)]' : 'hover:border-neutral-700'}`}
                          >
                            {isScanning && (
                              <div className="absolute inset-0 bg-gradient-to-t from-accent-color/10 to-transparent animate-pulse" />
                            )}
                            
                            {scanSuccess ? (
                              <ShieldCheck className="h-8 w-8 text-emerald-400" />
                            ) : isScanning ? (
                              <Activity className="h-8 w-8 text-accent-color animate-pulse" />
                            ) : (
                              <Smartphone className="h-8 w-8 text-neutral-400 group-hover:text-accent-color transition-colors" />
                            )}
                          </button>
                        </div>

                        <div className="w-full">
                          {isScanning ? (
                            <div className="space-y-1.5">
                              <span className="text-[8px] font-mono text-neutral-400 animate-pulse">SWEEPING MEMORY CLUSTERS... {scanProgress}%</span>
                              <div className="w-full bg-neutral-900 h-1 rounded-full overflow-hidden">
                                <div className="bg-accent-color h-full transition-all duration-150" style={{ width: `${scanProgress}%` }}></div>
                              </div>
                            </div>
                          ) : scanSuccess ? (
                            <div className="space-y-1">
                              <span className="text-[8.5px] font-mono text-emerald-400 font-bold block">SHIELD VERIFIED</span>
                              <span className="text-[8px] text-neutral-400 block leading-tight">100% Secure. All clusters clean.</span>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setScanSuccess(false);
                                setIsScanning(true);
                              }}
                              className="text-[8.5px] font-mono bg-neutral-900 hover:bg-neutral-800 px-4 py-1.5 border border-neutral-800 hover:border-neutral-700 rounded-md text-neutral-300 transition-all font-bold uppercase tracking-wider cursor-pointer"
                            >
                              Initialize Scan
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {phoneTab === "Vault" && (
                      <div className="flex-grow flex flex-col justify-between items-center">
                        <div className="text-center">
                          <span className="text-[8.5px] font-mono text-accent-color uppercase tracking-wider block font-bold">Secure Core</span>
                          <h4 className="text-sm font-bold text-white mt-0.5">Vault Lockbox</h4>
                        </div>

                        {/* Lock State UI */}
                        {isVaultLocked ? (
                          <div className="w-full flex-grow flex flex-col justify-between items-center py-2">
                            <div className={`text-center my-1.5 ${shake ? "animate-bounce" : ""}`}>
                              <Lock className="h-6 w-6 text-accent-color/80 mx-auto animate-pulse" />
                              <div className="flex gap-2 justify-center mt-2">
                                {[0, 1, 2, 3].map((idx) => (
                                  <div 
                                    key={idx} 
                                    className={`h-2.5 w-2.5 rounded-full border border-neutral-700 transition-colors duration-150 ${pin.length > idx ? "bg-accent-color border-accent-color" : "bg-neutral-950"}`}
                                  />
                                ))}
                              </div>
                              <span className="text-[7px] font-mono text-neutral-500 block mt-1.5">(Hint: Enter 1337)</span>
                            </div>

                            {/* Passcode Grid */}
                            <div className="grid grid-cols-3 gap-1.5 max-w-[150px]">
                              {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
                                <button
                                  key={num}
                                  onClick={() => handleKeypadPress(num)}
                                  className="h-8 w-10 rounded-md bg-neutral-900/90 border border-neutral-800 hover:border-neutral-700 active:bg-neutral-800 text-[10px] font-mono font-bold text-neutral-300 transition-colors flex items-center justify-center cursor-pointer"
                                >
                                  {num}
                                </button>
                              ))}
                              <button
                                onClick={() => setPin("")}
                                className="h-8 w-10 rounded-md bg-neutral-900/90 border border-neutral-800 text-[8px] font-mono font-bold text-red-450 transition-colors flex items-center justify-center hover:border-red-950 cursor-pointer"
                              >
                                CLR
                              </button>
                              <button
                                onClick={() => handleKeypadPress("0")}
                                className="h-8 w-10 rounded-md bg-neutral-900/90 border border-neutral-800 hover:border-neutral-700 active:bg-neutral-800 text-[10px] font-mono font-bold text-neutral-300 transition-colors flex items-center justify-center cursor-pointer"
                              >
                                0
                              </button>
                              <button
                                onClick={() => {
                                  if (pin === "1337") {
                                    setIsVaultLocked(false);
                                  } else if (pin.length > 0) {
                                    setShake(true);
                                    setTimeout(() => setShake(false), 500);
                                    setPin("");
                                  }
                                }}
                                className="h-8 w-10 rounded-md bg-accent-color text-neutral-950 text-[8px] font-mono font-bold transition-all flex items-center justify-center hover:bg-accent-hover-color cursor-pointer"
                              >
                                ENT
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex-grow flex flex-col justify-between items-center text-center w-full py-2">
                            <Unlock className="h-8 w-8 text-emerald-400 animate-bounce" />
                            <div className="bg-emerald-950/30 border border-emerald-500/20 rounded-lg p-2.5 my-2 w-full">
                              <span className="text-[8.5px] font-mono text-emerald-400 font-extrabold block uppercase tracking-wide">ACCESS GRANTED</span>
                              <span className="text-[7.5px] text-neutral-300 font-mono block mt-1.5">TOKEN: SHA_256_E2EE_VAL</span>
                              <span className="text-[7.5px] text-neutral-400 font-mono block mt-0.5">TUNNEL: ACTIVE_SECURE_TUNNEL</span>
                            </div>
                            <button
                              onClick={() => {
                                setIsVaultLocked(true);
                                setPin("");
                              }}
                              className="text-[8.5px] font-mono bg-neutral-900 hover:bg-neutral-800 px-4 py-1.5 border border-neutral-800 rounded-md text-neutral-300 transition-all font-bold uppercase tracking-wider cursor-pointer"
                            >
                              Relock Vault
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Tabs Nav */}
                  <div className="mt-3.5 border-t border-neutral-900 pt-2.5 flex justify-around text-[9px] font-mono font-extrabold tracking-wider text-neutral-400">
                    <button 
                      onClick={() => setPhoneTab("Home")} 
                      className={`pb-1 transition-colors relative cursor-pointer ${phoneTab === "Home" ? "text-accent-color" : "hover:text-neutral-200"}`}
                    >
                      HOME
                      {phoneTab === "Home" && (
                        <span className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 h-0.5 w-4 bg-accent-color rounded-full"></span>
                      )}
                    </button>
                    <button 
                      onClick={() => setPhoneTab("Scan")} 
                      className={`pb-1 transition-colors relative cursor-pointer ${phoneTab === "Scan" ? "text-accent-color" : "hover:text-neutral-200"}`}
                    >
                      SCAN
                      {phoneTab === "Scan" && (
                        <span className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 h-0.5 w-4 bg-accent-color rounded-full"></span>
                      )}
                    </button>
                    <button 
                      onClick={() => setPhoneTab("Vault")} 
                      className={`pb-1 transition-colors relative cursor-pointer ${phoneTab === "Vault" ? "text-accent-color" : "hover:text-neutral-200"}`}
                    >
                      VAULT
                      {phoneTab === "Vault" && (
                        <span className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 h-0.5 w-4 bg-accent-color rounded-full"></span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 font-mono font-bold text-[9px] text-secondary-text-color text-center uppercase tracking-widest">
              Universal Client-Side Runtimes
            </div>

          </div>

          {/* Box 3 (Square): Cloud & API Infrastructure */}
          <div 
            className="border border-border-color bg-surface-color p-6 sm:p-8 flex flex-col justify-between overflow-hidden relative group transition-all duration-300 shadow-theme-card hover:shadow-theme-card-hover"
            style={{
              borderRadius: "var(--radius-card)"
            }}
          >
            
            <div className="text-left z-10">
              <div 
                className="inline-flex h-9 w-9 items-center justify-center bg-accent-color text-background-color mb-5 transition-colors duration-300"
                style={{ borderRadius: "var(--radius-button)" }}
              >
                <CloudLightning className="h-4.5 w-4.5" />
              </div>
              <h3 className="font-display text-xl font-bold tracking-tight text-primary-text-color">
                Cloud Infrastructure
              </h3>
              <p className="mt-2 text-xs text-secondary-text-color font-light leading-relaxed">
                Deployments spanning multi-region clusters with automatic backup policies, global CDN edge, and secure VPC tunnels.
              </p>
            </div>

            {/* Glowing Cloud/Server Cluster Flowchart Block */}
            <div className="mt-6 border border-border-color bg-bg-color rounded-lg p-3 relative shadow-md transition-colors duration-400">
              <div className="flex justify-between items-center mb-3">
                <span className="font-sans text-[8px] uppercase text-secondary-text-color font-bold">Cloud Deployment</span>
                <span className="flex items-center gap-1 font-mono text-[7px] text-emerald-500 font-bold">
                  <span className="h-1 w-1 bg-emerald-500 rounded-full animate-ping"></span>
                  REPLICATED
                </span>
              </div>
              
              {/* Micro interactive flowchart mockup */}
              <div className="flex items-center justify-between gap-2.5 py-1 text-[8px] font-mono text-primary-text-color">
                <div className="flex-1 text-center py-1.5 px-1 border border-border-color/60 rounded bg-surface-color font-semibold shadow-sm hover:border-accent-color transition-colors">
                  [ EDGE ]
                  <span className="block text-[6px] text-secondary-text-color mt-0.5">Route53</span>
                </div>
                <div className="text-secondary-text-color font-bold">→</div>
                <div className="flex-1 text-center py-1.5 px-1 border border-border-color/60 rounded bg-surface-color font-semibold shadow-sm hover:border-accent-color transition-colors">
                  [ LOAD_B ]
                  <span className="block text-[6px] text-secondary-text-color mt-0.5">ELB v2</span>
                </div>
                <div className="text-secondary-text-color font-bold">→</div>
                <div className="flex-1 text-center py-1.5 px-1 border border-border-color/60 rounded bg-surface-color font-semibold shadow-sm hover:border-accent-color transition-colors">
                  [ HOSTS ]
                  <span className="block text-[6px] text-secondary-text-color mt-0.5">EC2 / ECS</span>
                </div>
              </div>
              
              {/* Floating metrics */}
              <div className="mt-2.5 flex items-center justify-between border-t border-border-color/60 pt-2 text-[7px] text-secondary-text-color uppercase font-mono font-bold">
                <span>Loss: 0.00%</span>
                <span>Instances Active</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
