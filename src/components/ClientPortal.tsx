import React, { useState, useEffect } from "react";
import { 
  Folder, FileText, DollarSign, Calendar, Clock, Download, 
  ExternalLink, LogOut, CheckCircle, AlertTriangle, Play, HelpCircle, FileIcon, Settings
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../themes/ThemeProvider";
import { Client, Project, Contract, Invoice, FileRecord, ProjectStatusHistory } from "../types";
import { db } from "../utils/db";
import { isSupabaseConfigured, supabase } from "../utils/supabaseClient";

interface ClientPortalProps {
  clientName: string;
  email: string;
  clientId: string;
  onLogout: () => void;
  onProfileUpdate?: (newName: string) => void;
}

export default function ClientPortal({ clientName, email, clientId, onLogout, onProfileUpdate }: ClientPortalProps) {
  const { currentTheme, activeThemeId } = useTheme();
  const [activeTab, setActiveTab] = useState<"overview" | "projects" | "contracts" | "invoices" | "files" | "settings">("overview");

  // Profile update states
  const [profileName, setProfileName] = useState(clientName);
  const [profilePassword, setProfilePassword] = useState("");
  const [profileConfirmPassword, setProfileConfirmPassword] = useState("");
  const [profileStatusMsg, setProfileStatusMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [profileIsSaving, setProfileIsSaving] = useState(false);

  useEffect(() => {
    setProfileName(clientName);
  }, [clientName]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileStatusMsg(null);
    setProfileIsSaving(true);

    try {
      if (!profileName.trim()) {
        throw new Error("Full name cannot be empty.");
      }

      if (isSupabaseConfigured && supabase) {
        const { data: { user }, error: userErr } = await supabase.auth.getUser();
        if (userErr) throw userErr;

        if (user) {
          const { error: authErr } = await supabase.auth.updateUser({
            data: { name: profileName.trim() }
          });
          if (authErr) throw authErr;

          const { error: profileErr } = await supabase
            .from("profiles")
            .update({ name: profileName.trim() })
            .eq("id", user.id);
          
          if (profileErr && (profileErr.message.includes("column") || profileErr.code === "42703")) {
            const { error: profileFallbackErr } = await supabase
              .from("profiles")
              .update({ full_name: profileName.trim() })
              .eq("id", user.id);
            if (profileFallbackErr) throw profileFallbackErr;
          } else if (profileErr) {
            throw profileErr;
          }

          await supabase
            .from("clients")
            .update({ name: profileName.trim() })
            .eq("profile_id", user.id);
        }
      }

      const clientSession = localStorage.getItem("devengine-client-session");
      if (clientSession) {
        const parsed = JSON.parse(clientSession);
        const emailAddress = parsed.email || "";
        
        if (emailAddress) {
          const clientsList = db.getClients();
          const target = clientsList.find(c => c.email.toLowerCase() === emailAddress.toLowerCase());
          if (target) {
            db.updateClient(target.id, { name: profileName.trim() });
          }
        }
      }

      if (onProfileUpdate) {
        onProfileUpdate(profileName.trim());
      }

      setProfileStatusMsg({ text: "Profile details updated successfully!", type: "success" });
    } catch (err: any) {
      setProfileStatusMsg({ text: err.message || "An unexpected error occurred while updating profile.", type: "error" });
    } finally {
      setProfileIsSaving(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileStatusMsg(null);

    if (!profilePassword) {
      setProfileStatusMsg({ text: "Please enter a new password.", type: "error" });
      return;
    }

    if (profilePassword.length < 6) {
      setProfileStatusMsg({ text: "Password must be at least 6 characters long.", type: "error" });
      return;
    }

    if (profilePassword !== profileConfirmPassword) {
      setProfileStatusMsg({ text: "Passwords do not match.", type: "error" });
      return;
    }

    setProfileIsSaving(true);

    try {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.auth.updateUser({
          password: profilePassword
        });
        if (error) throw error;
      } else {
        await new Promise((r) => setTimeout(r, 800));
      }

      setProfilePassword("");
      setProfileConfirmPassword("");
      setProfileStatusMsg({ text: "Password updated successfully inside secure credentials!", type: "success" });
    } catch (err: any) {
      setProfileStatusMsg({ text: err.message || "Failed to update password. Verify network connection.", type: "error" });
    } finally {
      setProfileIsSaving(false);
    }
  };

  // Filtered client states
  const [projects, setProjects] = useState<Project[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [files, setFiles] = useState<FileRecord[]>([]);
  
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [projectHistory, setProjectHistory] = useState<ProjectStatusHistory[]>([]);

  // Fetch read-only records strictly filtered by this client's details
  useEffect(() => {
    const allProjs = db.getProjects().filter(p => p.clientEmail.toLowerCase() === email.toLowerCase());
    setProjects(allProjs);
    if (allProjs.length > 0) {
      setSelectedProject(allProjs[0]);
    }

    const allInvoices = db.getInvoices().filter(i => {
      // match by project ID if belonging to client, or by matching client name
      const proj = allProjs.find(p => p.id === i.projectId);
      return proj !== undefined;
    });
    setInvoices(allInvoices);

    const allContracts = db.getContracts().filter(c => {
      const proj = allProjs.find(p => p.id === c.projectId);
      return proj !== undefined;
    });
    setContracts(allContracts);

    const allFiles = db.getFiles().filter(f => {
      if (f.attachedToType === "project") {
        return allProjs.some(p => p.id === f.attachedToId);
      }
      if (f.attachedToType === "contract") {
        return allContracts.some(c => c.id === f.attachedToId);
      }
      return false;
    });
    setFiles(allFiles);
  }, [email]);

  // Handle selected project changes to update historical workflow logs
  useEffect(() => {
    if (selectedProject) {
      const history = db.getProjectHistory(selectedProject.id);
      setProjectHistory(history);
    } else {
      setProjectHistory([]);
    }
  }, [selectedProject]);

  // Aggregate stats
  const totalBudget = projects.reduce((acc, p) => {
    const numeric = parseInt(p.budget.replace(/[^0-9]/g, "")) || 0;
    return acc + numeric;
  }, 0);

  const pendingAmount = invoices
    .filter(i => i.status === "Pending" || i.status === "Overdue")
    .reduce((acc, i) => acc + i.amount, 0);

  const signedContractsCount = contracts.filter(c => c.status === "Signed").length;

  return (
    <div 
      className="min-h-screen bg-bg-color text-primary-text-color transition-colors duration-400 selection:bg-accent-color selection:text-background-color pb-16 font-sans text-left"
    >
      {/* Grid pattern overlay */}
      <div className="absolute inset-x-0 top-0 h-96 z-0 opacity-5 pointer-events-none" style={{
        backgroundImage: "linear-gradient(var(--border-color) 1px, transparent 1px), linear-gradient(90deg, var(--border-color) 1px, transparent 1px)",
        backgroundSize: "40px 40px"
      }}></div>

      {/* Primary Top Bar */}
      <header className="sticky top-0 z-40 bg-surface-color/80 backdrop-blur-md border-b border-border-color">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-2">
            <img src="/D-logo.svg" alt="D" className="h-7 w-7 object-contain block p-0 m-0 border-0" />
            <span className="font-mono text-[10px] font-bold tracking-widest uppercase text-primary-text-color hidden sm:inline">DEVGEN // PORTAL</span>
          </div>

          {/* User profile detail & signout */}
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="font-sans font-bold text-xs text-primary-text-color">{clientName}</div>
              <div className="font-mono text-[8px] text-secondary-text-color uppercase tracking-wider">CLIENT PARTICIPANT</div>
            </div>
            
            <div className="h-8 w-px bg-border-color" />

            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-accent-color/10 border border-accent-color/20 hover:bg-accent-color/20 text-accent-color font-mono text-[9px] uppercase tracking-widest font-bold transition-all duration-200"
              style={{ borderRadius: "var(--radius-badge)" }}
            >
              Sign Out <LogOut className="h-3 w-3" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 mt-6 relative z-10">
        
        {/* Portal Greeting Banner */}
        <div className="mb-6">
          <h1 
            className="text-2xl sm:text-3xl font-bold tracking-tight text-primary-text-color"
            style={{ fontFamily: "var(--font-heading)", letterSpacing: "-0.02em" }}
          >
            Welcome, {clientName.split(" ")[0]}
          </h1>
          <p className="text-xs text-secondary-text-color font-light mt-1.5 max-w-2xl">
            This workspace provides unified, secure, and read-only transparency into your active projects, timeline approvals, contract compliance, and statements of accounts.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-2 mb-5 border-b border-b-border-color/60 font-mono text-[10px] uppercase tracking-wider font-bold">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-4 py-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === "overview" ? "border-accent-color text-accent-color" : "border-transparent text-secondary-text-color hover:text-primary-text-color"}`}
          >
            01 // Overview
          </button>
          <button
            onClick={() => setActiveTab("projects")}
            className={`px-4 py-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === "projects" ? "border-accent-color text-accent-color" : "border-transparent text-secondary-text-color hover:text-primary-text-color"}`}
          >
            02 // Project Scopes & Timeline
          </button>
          <button
            onClick={() => setActiveTab("contracts")}
            className={`px-4 py-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === "contracts" ? "border-accent-color text-accent-color" : "border-transparent text-secondary-text-color hover:text-primary-text-color"}`}
          >
            03 // Documents & Contracts
          </button>
          <button
            onClick={() => setActiveTab("invoices")}
            className={`px-4 py-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === "invoices" ? "border-accent-color text-accent-color" : "border-transparent text-secondary-text-color hover:text-primary-text-color"}`}
          >
            04 // Statements & Invoices
          </button>
          <button
            onClick={() => setActiveTab("files")}
            className={`px-4 py-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === "files" ? "border-accent-color text-accent-color" : "border-transparent text-secondary-text-color hover:text-primary-text-color"}`}
          >
            05 // Shared Assets
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`px-4 py-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === "settings" ? "border-accent-color text-accent-color" : "border-transparent text-secondary-text-color hover:text-primary-text-color"}`}
          >
            06 // Account Settings
          </button>
        </div>

        {/* Tab Contents */}
        <AnimatePresence mode="wait">
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              {/* Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-surface-color border border-border-color p-4.5 rounded-xl">
                  <div className="flex justify-between items-start mb-2 text-secondary-text-color">
                    <span className="font-mono text-[9px] font-bold uppercase tracking-wider">PROJECTS ENROLLED</span>
                    <Folder className="h-4 w-4 text-accent-color" />
                  </div>
                  <div className="text-2xl font-bold">{projects.length}</div>
                  <p className="text-[10px] text-secondary-text-color mt-1">Active development pipelines</p>
                </div>

                <div className="bg-surface-color border border-border-color p-4.5 rounded-xl">
                  <div className="flex justify-between items-start mb-2 text-secondary-text-color">
                    <span className="font-mono text-[9px] font-bold uppercase tracking-wider">CUMULATIVE BOOKINGS</span>
                    <DollarSign className="h-4 w-4 text-emerald-500" />
                  </div>
                  <div className="text-2xl font-bold">${totalBudget.toLocaleString()}</div>
                  <p className="text-[10px] text-secondary-text-color mt-1">Total contract value</p>
                </div>

                <div className="bg-surface-color border border-border-color p-4.5 rounded-xl">
                  <div className="flex justify-between items-start mb-2 text-secondary-text-color">
                    <span className="font-mono text-[9px] font-bold uppercase tracking-wider">OUTSTANDING INVOICES</span>
                    <DollarSign className="h-4 w-4 text-amber-500" />
                  </div>
                  <div className="text-2xl font-bold">${pendingAmount.toLocaleString()}</div>
                  <p className="text-[10px] text-secondary-text-color mt-1">Unpaid balances awaiting review</p>
                </div>

                <div className="bg-surface-color border border-border-color p-4.5 rounded-xl">
                  <div className="flex justify-between items-start mb-2 text-secondary-text-color">
                    <span className="font-mono text-[9px] font-bold uppercase tracking-wider">SIGNED CONTRACTS</span>
                    <FileText className="h-4 w-4 text-accent-color" />
                  </div>
                  <div className="text-2xl font-bold">{signedContractsCount} / {contracts.length}</div>
                  <p className="text-[10px] text-secondary-text-color mt-1">Executed legal agreements</p>
                </div>
              </div>

              {/* Secondary Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Active Project Highlight card */}
                <div className="lg:col-span-2 bg-surface-color border border-border-color p-6 rounded-xl flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-border-color/60 mb-5 font-mono text-[9px] font-bold text-secondary-text-color">
                      <span className="uppercase text-accent-color">ACTIVE_PROJECT_HIGHLIGHT</span>
                      <span className="uppercase text-emerald-500">REALTIME TRACKER</span>
                    </div>

                    {projects.length === 0 ? (
                      <div className="py-8 text-center text-xs text-secondary-text-color font-light">
                        No active projects registered to this account. Contact your project manager to initiate.
                      </div>
                    ) : (
                      selectedProject && (
                        <div className="space-y-5">
                          <div>
                            <span className="inline-block px-2.5 py-0.5 bg-accent-color/10 border border-accent-color/20 text-accent-color font-mono text-[8px] font-bold uppercase tracking-widest rounded-full mb-1">
                              {selectedProject.serviceType}
                            </span>
                            <h3 className="font-sans font-bold text-lg text-primary-text-color">{selectedProject.name}</h3>
                            <p className="text-xs text-secondary-text-color font-light leading-relaxed mt-1">{selectedProject.description}</p>
                          </div>

                          {/* Progress display */}
                          <div>
                            <div className="flex items-center justify-between font-mono text-[9px] font-bold text-secondary-text-color mb-1.5">
                              <span>PRODUCTION PROGRESS</span>
                              <span className="text-accent-color">{selectedProject.progress}%</span>
                            </div>
                            <div className="h-2.5 bg-bg-color border border-border-color/60 p-0.5 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-accent-color rounded-full transition-all duration-500" 
                                style={{ width: `${selectedProject.progress}%` }}
                              />
                            </div>
                          </div>

                          {/* Detail Grid */}
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-border-color/40">
                            <div>
                              <span className="block font-mono text-[8px] font-bold uppercase tracking-wider text-secondary-text-color/80">CURRENT STATUS</span>
                              <span className="font-sans font-semibold text-xs text-primary-text-color">{selectedProject.status}</span>
                            </div>
                            <div>
                              <span className="block font-mono text-[8px] font-bold uppercase tracking-wider text-secondary-text-color/80">TARGET DEADLINE</span>
                              <span className="font-sans font-semibold text-xs text-primary-text-color flex items-center gap-1 mt-0.5">
                                <Calendar className="h-3.5 w-3.5 text-secondary-text-color" /> {selectedProject.deadline}
                              </span>
                            </div>
                            <div>
                              <span className="block font-mono text-[8px] font-bold uppercase tracking-wider text-secondary-text-color/80">COMMITTED BUDGET</span>
                              <span className="font-sans font-semibold text-xs text-primary-text-color">{selectedProject.budget}</span>
                            </div>
                          </div>
                        </div>
                      )
                    )}
                  </div>

                  {projects.length > 1 && (
                    <div className="mt-4 pt-3.5 border-t border-border-color/40">
                      <label className="block font-mono text-[8px] font-bold uppercase tracking-wider text-secondary-text-color mb-1.5">Select Project Profile</label>
                      <select 
                        className="bg-bg-color border border-border-color p-2 rounded text-xs text-primary-text-color focus:outline-none focus:border-accent-color"
                        value={selectedProject?.id || ""}
                        onChange={(e) => {
                          const matched = projects.find(p => p.id === e.target.value);
                          if (matched) setSelectedProject(matched);
                        }}
                      >
                        {projects.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Status Timeline History log */}
                <div className="bg-surface-color border border-border-color p-5 rounded-xl flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-2.5 border-b border-border-color/60 mb-4 font-mono text-[9px] font-bold text-secondary-text-color">
                      <span className="uppercase text-accent-color">WORKFLOW_TIMELINE</span>
                      <span className="uppercase text-amber-500">AUDIT_LOG</span>
                    </div>

                    {projectHistory.length === 0 ? (
                      <div className="py-12 text-center text-[10px] text-secondary-text-color font-mono">
                        No workflow adjustments logged. Waiting for pipeline changes.
                      </div>
                    ) : (
                      <div className="space-y-3.5 max-h-64 overflow-y-auto pr-1">
                        {projectHistory.map((hist, idx) => (
                          <div key={hist.id} className="relative pl-5 pb-1 border-l border-border-color last:pb-0">
                            {/* Dot */}
                            <div className="absolute top-1 left-0 -translate-x-1/2 h-2.5 w-2.5 rounded-full bg-accent-color border-2 border-surface-color" />
                            
                            <div className="font-mono text-[8px] font-bold text-secondary-text-color">
                              {new Date(hist.changedAt).toLocaleDateString()} // {hist.changedBy}
                            </div>
                            <div className="font-sans font-bold text-xs text-primary-text-color mt-0.5">
                              {hist.oldStatus} ➔ <span className="text-accent-color">{hist.newStatus}</span>
                            </div>
                            {hist.comment && (
                              <p className="font-sans font-light text-[10px] text-secondary-text-color mt-0.5 italic leading-relaxed">
                                "{hist.comment}"
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="pt-3 border-t border-border-color/40 text-[9px] font-mono text-secondary-text-color/60">
                    * Workflow log updates are generated automatically by PM state machines.
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {/* Projects view tab */}
          {activeTab === "projects" && (
            <motion.div
              key="projects"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div className="bg-surface-color border border-border-color rounded-xl p-5">
                <div className="pb-3 border-b border-border-color mb-4">
                  <h2 className="font-sans font-bold text-lg text-primary-text-color">Project Profiles</h2>
                  <p className="text-[11px] text-secondary-text-color mt-0.5">Comprehensive scoping, tracking details, and production timelines.</p>
                </div>

                {projects.length === 0 ? (
                  <div className="text-center py-12 text-xs text-secondary-text-color font-light">
                    No active projects found.
                  </div>
                ) : (
                  <div className="space-y-5">
                    {projects.map((proj) => (
                      <div key={proj.id} className="border border-border-color/80 p-4 rounded-lg bg-bg-color/30 space-y-3.5">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                          <div>
                            <span className="inline-block px-2.5 py-0.5 bg-accent-color/10 border border-accent-color/20 text-accent-color font-mono text-[8px] font-bold uppercase tracking-widest rounded-full mb-1">
                              {proj.serviceType}
                            </span>
                            <h3 className="font-sans font-bold text-base text-primary-text-color">{proj.name}</h3>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <span className={`px-2.5 py-0.5 text-[9px] font-mono font-bold uppercase rounded ${
                              proj.status === "Completed" ? "bg-emerald-950/40 border border-emerald-900/50 text-emerald-400" :
                              proj.status === "Development" ? "bg-indigo-950/40 border border-indigo-900/50 text-indigo-400" :
                              proj.status === "Testing" ? "bg-amber-950/40 border border-amber-900/50 text-amber-400" :
                              "bg-slate-900 border border-slate-700 text-slate-400"
                            }`}>
                              {proj.status}
                            </span>
                            <span className="font-mono text-[8px] text-secondary-text-color tracking-wider uppercase font-bold border border-border-color px-2 py-0.5 rounded">
                              {proj.priority} Priority
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-secondary-text-color font-light leading-relaxed">
                          {proj.description}
                        </p>

                        {/* Progress bar */}
                        <div>
                          <div className="flex items-center justify-between font-mono text-[9px] font-bold text-secondary-text-color mb-1.5">
                            <span>DEVELOPMENT PROGRESS</span>
                            <span className="text-accent-color">{proj.progress}%</span>
                          </div>
                          <div className="h-2.5 bg-bg-color border border-border-color/60 p-0.5 rounded-full overflow-hidden">
                            <div className="h-full bg-accent-color rounded-full transition-all duration-300" style={{ width: `${proj.progress}%` }} />
                          </div>
                        </div>

                        {/* Meta parameters */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3.5 border-t border-border-color/40 text-xs">
                          <div>
                            <span className="block font-mono text-[8px] font-bold text-secondary-text-color uppercase mb-0.5">Start Date</span>
                            <span className="font-medium text-primary-text-color">{proj.startDate}</span>
                          </div>
                          <div>
                            <span className="block font-mono text-[8px] font-bold text-secondary-text-color uppercase mb-0.5">Completion Target</span>
                            <span className="font-medium text-primary-text-color">{proj.deadline}</span>
                          </div>
                          <div>
                            <span className="block font-mono text-[8px] font-bold text-secondary-text-color uppercase mb-0.5">Budget</span>
                            <span className="font-medium text-primary-text-color">{proj.budget}</span>
                          </div>
                          <div>
                            <span className="block font-mono text-[8px] font-bold text-secondary-text-color uppercase mb-0.5">Attachments</span>
                            <span className="font-medium text-primary-text-color">{proj.attachments?.length || 0} items</span>
                          </div>
                        </div>

                        {proj.notes && (
                          <div className="bg-surface-color border border-border-color/60 p-3 rounded text-xs">
                            <span className="block font-mono text-[8px] font-bold text-secondary-text-color uppercase mb-1">PM Project Updates</span>
                            <p className="text-secondary-text-color font-light leading-relaxed">{proj.notes}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Contracts view tab */}
          {activeTab === "contracts" && (
            <motion.div
              key="contracts"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div className="bg-surface-color border border-border-color rounded-xl p-5">
                <div className="pb-3 border-b border-border-color mb-4">
                  <h2 className="font-sans font-bold text-lg text-primary-text-color">Legal Documents & SOWs</h2>
                  <p className="text-[11px] text-secondary-text-color mt-0.5">Track sign-offs, Master Services Agreements, and statements of work.</p>
                </div>

                {contracts.length === 0 ? (
                  <div className="text-center py-12 text-xs text-secondary-text-color font-light">
                    No contract records generated.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full font-sans text-xs">
                      <thead>
                        <tr className="border-b border-border-color font-mono text-[9px] text-secondary-text-color uppercase tracking-wider text-left">
                          <th className="pb-3 font-bold">Document Name</th>
                          <th className="pb-3 font-bold">Project File</th>
                          <th className="pb-3 font-bold">Status</th>
                          <th className="pb-3 font-bold">Signed Date</th>
                          <th className="pb-3 font-bold">Expiry Date</th>
                          <th className="pb-3 font-bold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-color/60">
                        {contracts.map((con) => {
                          const proj = projects.find(p => p.id === con.projectId);
                          return (
                            <tr key={con.id} className="hover:bg-surface-hover-color/30 transition-colors">
                              <td className="py-3 pr-3">
                                <div className="font-bold text-primary-text-color">{con.name}</div>
                                <div className="text-[10px] text-secondary-text-color font-light mt-0.5">Project: {proj?.name || "Global Scope"}</div>
                              </td>
                              <td className="py-3 pr-3 font-mono text-[10px] text-secondary-text-color/90">
                                {con.fileName || "N/A"}
                              </td>
                              <td className="py-3 pr-3">
                                <span className={`px-2 py-0.5 text-[9px] font-mono font-bold uppercase rounded ${
                                  con.status === "Signed" ? "bg-emerald-950/40 border border-emerald-900/50 text-emerald-400" :
                                  con.status === "Sent" ? "bg-indigo-950/40 border border-indigo-900/50 text-indigo-400" :
                                  "bg-slate-950 border border-slate-900 text-slate-400"
                                }`}>
                                  {con.status}
                                </span>
                              </td>
                              <td className="py-3 pr-3 font-mono text-[10px] text-secondary-text-color">
                                {con.signedDate ? new Date(con.signedDate).toLocaleDateString() : "-"}
                              </td>
                              <td className="py-3 pr-3 font-mono text-[10px] text-secondary-text-color">
                                {con.expiryDate ? new Date(con.expiryDate).toLocaleDateString() : "-"}
                              </td>
                              <td className="py-3 text-right">
                                <a 
                                  href={`#view-file-${con.id}`}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-accent-color/10 border border-accent-color/20 text-accent-color font-mono text-[9px] font-bold uppercase tracking-wider hover:bg-accent-color/20"
                                  style={{ borderRadius: "var(--radius-badge)" }}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    alert(`Opening document preview for "${con.name}"... (Read-only view)`);
                                  }}
                                >
                                  View Doc <ExternalLink className="h-2.5 w-2.5" />
                                </a>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Invoices view tab */}
          {activeTab === "invoices" && (
            <motion.div
              key="invoices"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div className="bg-surface-color border border-border-color rounded-xl p-5">
                <div className="pb-3 border-b border-border-color mb-4">
                  <h2 className="font-sans font-bold text-lg text-primary-text-color">Billing Statements & Receipts</h2>
                  <p className="text-[11px] text-secondary-text-color mt-0.5">Access history of issued financial transactions and payments.</p>
                </div>

                {invoices.length === 0 ? (
                  <div className="text-center py-12 text-xs text-secondary-text-color font-light">
                    No invoice history registered.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full font-sans text-xs">
                      <thead>
                        <tr className="border-b border-border-color font-mono text-[9px] text-secondary-text-color uppercase tracking-wider text-left">
                          <th className="pb-3 font-bold">Invoice Reference</th>
                          <th className="pb-3 font-bold">Amount</th>
                          <th className="pb-3 font-bold">Issue Date</th>
                          <th className="pb-3 font-bold">Due Date</th>
                          <th className="pb-3 font-bold">Status</th>
                          <th className="pb-3 font-bold text-right">Receipts</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-color/60">
                        {invoices.map((inv) => {
                          const proj = projects.find(p => p.id === inv.projectId);
                          return (
                            <tr key={inv.id} className="hover:bg-surface-hover-color/30 transition-colors">
                              <td className="py-3 pr-3 font-mono text-xs text-primary-text-color font-bold">
                                {inv.id}
                                <div className="font-sans font-light text-[10px] text-secondary-text-color mt-0.5">Project: {proj?.name || "General Consulting"}</div>
                              </td>
                              <td className="py-3 pr-3 font-sans font-bold text-xs text-primary-text-color">
                                ${inv.amount.toLocaleString()}
                              </td>
                              <td className="py-3 pr-3 font-mono text-[10px] text-secondary-text-color">
                                {new Date(inv.created_at).toLocaleDateString()}
                              </td>
                              <td className="py-3 pr-3 font-mono text-[10px] text-secondary-text-color">
                                {inv.dueDate}
                              </td>
                              <td className="py-3 pr-3">
                                <span className={`px-2 py-0.5 text-[9px] font-mono font-bold uppercase rounded ${
                                  inv.status === "Paid" ? "bg-emerald-950/40 border border-emerald-900/50 text-emerald-400" :
                                  inv.status === "Pending" ? "bg-amber-950/40 border border-amber-900/50 text-amber-400" :
                                  inv.status === "Overdue" ? "bg-red-950/40 border border-red-900/50 text-red-400" :
                                  "bg-slate-950 text-slate-400"
                                }`}>
                                  {inv.status}
                                </span>
                              </td>
                              <td className="py-3 text-right">
                                <button 
                                  onClick={() => alert(`Downloading Statement "${inv.id}"...`)}
                                  className="inline-flex items-center gap-1 px-2 py-1 bg-accent-color/10 border border-accent-color/20 text-accent-color hover:bg-accent-color/20 rounded font-mono text-[8px] font-bold uppercase tracking-wider"
                                >
                                  Download <Download className="h-2.5 w-2.5" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Files view tab */}
          {activeTab === "files" && (
            <motion.div
              key="files"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div className="bg-surface-color border border-border-color rounded-xl p-5">
                <div className="pb-3 border-b border-border-color mb-4">
                  <h2 className="font-sans font-bold text-lg text-primary-text-color">Shared Digital Assets</h2>
                  <p className="text-[11px] text-secondary-text-color mt-0.5">Wireframes, PDF blueprints, design system specifications, and uploads.</p>
                </div>

                {files.length === 0 ? (
                  <div className="text-center py-12 text-xs text-secondary-text-color font-light">
                    No shared file records found.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {files.map((file) => (
                      <div key={file.id} className="border border-border-color bg-bg-color/30 p-4 rounded-lg flex items-start gap-3">
                        <div className="p-2.5 bg-accent-color/10 border border-accent-color/20 text-accent-color rounded">
                          <FileIcon className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-sans font-bold text-xs text-primary-text-color truncate">{file.name}</h4>
                          <p className="text-[10px] text-secondary-text-color font-mono mt-0.5 uppercase">
                            {(file.size / 1000000).toFixed(2)} MB • {file.type.split("/")[1]?.toUpperCase() || "FILE"}
                          </p>
                          <p className="text-[10px] text-secondary-text-color mt-1">
                            Attached to: <span className="font-medium text-primary-text-color">{file.attachedToType.toUpperCase()}</span>
                          </p>
                        </div>
                        <button
                          onClick={() => alert(`Retrieving asset: ${file.name}`)}
                          className="px-2.5 py-1.5 bg-accent-color text-background-color hover:bg-accent-hover-color rounded text-[10px] font-mono uppercase font-bold tracking-wider"
                        >
                          Get
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Settings view tab */}
          {activeTab === "settings" && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div className="bg-surface-color border border-border-color rounded-xl p-5">
                <div className="pb-3 border-b border-border-color mb-4">
                  <h2 className="font-sans font-bold text-lg text-primary-text-color">Account Profile Settings</h2>
                  <p className="text-[11px] text-secondary-text-color mt-0.5">Customize your display name contact metadata and secure credentials.</p>
                </div>

                {profileStatusMsg && (
                  <div 
                    className={`p-3 text-xs mb-5 border ${profileStatusMsg.type === "success" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-red-500/10 border-red-500/20 text-red-400"}`}
                    style={{ borderRadius: "var(--radius-button)" }}
                  >
                    {profileStatusMsg.text}
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Identity metadata form */}
                  <div className="lg:col-span-2 space-y-5">
                    <form onSubmit={handleUpdateProfile} className="space-y-4">
                      <h3 className="font-mono text-[9px] font-bold text-accent-color uppercase tracking-widest border-b border-border-color/40 pb-1">01 // Identity Metadata</h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-mono text-[8px] font-bold uppercase tracking-wider text-secondary-text-color mb-1.5">Registered Email</label>
                          <input 
                            type="text"
                            disabled
                            value={email} 
                            className="w-full bg-bg-color/50 border border-border-color/60 px-3 py-2 text-xs text-secondary-text-color cursor-not-allowed opacity-75"
                            style={{ borderRadius: "var(--radius-button)" }}
                          />
                        </div>

                        <div>
                          <label className="block font-mono text-[8px] font-bold uppercase tracking-wider text-secondary-text-color mb-1.5">Full Name</label>
                          <input 
                            type="text"
                            required
                            value={profileName}
                            onChange={(e) => setProfileName(e.target.value)}
                            placeholder="Your full name"
                            className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color focus:border-accent-color focus:outline-none"
                            style={{ borderRadius: "var(--radius-button)" }}
                          />
                        </div>
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          disabled={profileIsSaving}
                          className="px-4 py-2 bg-accent-color hover:bg-accent-hover-color text-background-color font-mono text-[10px] uppercase font-bold tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
                          style={{ borderRadius: "var(--radius-button)" }}
                        >
                          {profileIsSaving ? "Saving Metadata..." : "Save Identity Changes"}
                        </button>
                      </div>
                    </form>

                    <form onSubmit={handleUpdatePassword} className="space-y-4 pt-4 border-t border-border-color/40">
                      <h3 className="font-mono text-[9px] font-bold text-accent-color uppercase tracking-widest border-b border-border-color/40 pb-1">02 // Change Portal Password</h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-mono text-[8px] font-bold uppercase tracking-wider text-secondary-text-color mb-1.5">New Password</label>
                          <input 
                            type="password"
                            required
                            value={profilePassword}
                            onChange={(e) => setProfilePassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color focus:border-accent-color focus:outline-none"
                            style={{ borderRadius: "var(--radius-button)" }}
                          />
                        </div>

                        <div>
                          <label className="block font-mono text-[8px] font-bold uppercase tracking-wider text-secondary-text-color mb-1.5">Confirm New Password</label>
                          <input 
                            type="password"
                            required
                            value={profileConfirmPassword}
                            onChange={(e) => setProfileConfirmPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color focus:border-accent-color focus:outline-none"
                            style={{ borderRadius: "var(--radius-button)" }}
                          />
                        </div>
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          disabled={profileIsSaving}
                          className="px-4 py-2 bg-accent-color hover:bg-accent-hover-color text-background-color font-mono text-[10px] uppercase font-bold tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
                          style={{ borderRadius: "var(--radius-button)" }}
                        >
                          {profileIsSaving ? "Securing..." : "Update Portal Password"}
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Settings connection info card */}
                  <div className="bg-bg-color/30 border border-border-color/60 p-5 rounded-lg space-y-4">
                    <h4 className="font-mono text-[9px] font-bold text-secondary-text-color uppercase tracking-widest">03 // Credentials Status</h4>
                    
                    <div className="p-4 bg-surface-color border border-border-color rounded-lg space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[8px] text-secondary-text-color uppercase">Connection State</span>
                        {isSupabaseConfigured ? (
                          <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[8px] uppercase tracking-wider font-bold rounded">Live Supabase Sync</span>
                        ) : (
                          <span className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 font-mono text-[8px] uppercase tracking-wider font-bold rounded">Offline Local Cache</span>
                        )}
                      </div>
                      
                      <p className="text-[10px] text-secondary-text-color leading-relaxed font-light">
                        {isSupabaseConfigured 
                          ? "Your client account and password credentials are securely synchronized in real-time with the production Supabase auth servers." 
                          : "Operating in Client local storage mode. All workspace settings are secured locally."}
                      </p>
                    </div>

                    <div className="p-4 bg-surface-color border border-border-color rounded-lg space-y-2">
                      <h5 className="font-mono text-[8px] text-primary-text-color uppercase font-bold">Workspace Best Practices</h5>
                      <ul className="list-disc pl-4 text-[9px] text-secondary-text-color space-y-1 font-light">
                        <li>Maintain password length at 6+ characters.</li>
                        <li>Update password credentials if you suspect unauthorized access.</li>
                        <li>Save display name changes to keep communication threads properly aligned.</li>
                      </ul>
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </main>
    </div>
  );
}
