import React, { useState, useEffect } from "react";
import { 
  BarChart3, Users, Briefcase, FileText, Settings, LogOut, Plus, Search, 
  Trash2, Edit, Check, ArrowRight, UserCheck, Shield, KanbanSquare, 
  Table2, Bell, FileUp, Calendar, TrendingUp, Sparkles, CheckCircle2, ChevronRight,
  Filter, FileIcon, Mail, Phone, DollarSign, Clock, RefreshCcw
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../themes/ThemeProvider";
import { 
  Lead, Client, Project, ProjectStatus, ProjectProgress, 
  Task, TeamMember, Contract, Invoice, Notification, FileRecord, CustomService, UserRole
} from "../types";
import { db } from "../utils/db";
import { isSupabaseConfigured, supabase } from "../utils/supabaseClient";

interface AdminDashboardProps {
  username: string;
  onLogout: () => void;
  onProfileUpdate?: (newName: string) => void;
}

type TabType = 
  | "reports"
  | "leads"
  | "projects"
  | "clients"
  | "team"
  | "invoices"
  | "contracts"
  | "files"
  | "notifications"
  | "profile";

export default function AdminDashboard({ username, onLogout, onProfileUpdate }: AdminDashboardProps) {
  const { currentTheme, activeThemeId, setThemeId } = useTheme();
  const [activeTab, setActiveTab] = useState<TabType>("reports");
  
  // Real database states synced with localStorage / Supabase
  const [leads, setLeads] = useState<Lead[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [services, setServices] = useState<CustomService[]>([]);

  // Search/Filters states
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  
  // Project View mode (Table vs Kanban)
  const [projectViewMode, setProjectViewMode] = useState<"table" | "kanban">("kanban");

  // Notifications drawer state
  const [showNotificationDrawer, setShowNotificationDrawer] = useState(false);

  // Re-fetch all DB snapshots
  const refreshAllStates = () => {
    setLeads(db.getLeads());
    setProjects(db.getProjects());
    setClients(db.getClients());
    setTeamMembers(db.getTeamMembers());
    setInvoices(db.getInvoices());
    setContracts(db.getContracts());
    setFiles(db.getFiles());
    setNotifications(db.getNotifications());
    setServices(db.getServices());
  };

  useEffect(() => {
    refreshAllStates();
  }, []);

  // Unread notification count
  const unreadCount = notifications.filter(n => !n.read).length;

  // ==========================================
  // MODAL CREATION STATES
  // ==========================================
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);
  const [leadForm, setLeadForm] = useState({
    name: "", email: "", phone: "", projectType: "Website Development", budget: "$10,000 – $25,000", message: ""
  });

  const [showConvertLeadModal, setShowConvertLeadModal] = useState<Lead | null>(null);
  const [conversionForm, setConversionForm] = useState({
    projectName: "",
    budget: "",
    startDate: new Date().toISOString().split("T")[0],
    deadline: new Date(Date.now() + 45 * 86400000).toISOString().split("T")[0],
    assignedTeamMemberId: "",
    priority: "Medium" as "Low" | "Medium" | "High" | "Urgent"
  });

  const [showAddProjectModal, setShowAddProjectModal] = useState(false);
  const [projectForm, setProjectForm] = useState({
    name: "", projectType: "Website Development", clientName: "", clientEmail: "", clientPhone: "", 
    description: "", budget: "$25,000", startDate: "", deadline: "", assignedTeamMemberId: "", 
    priority: "Medium" as "Low" | "Medium" | "High" | "Urgent", status: "Inquiry" as ProjectStatus, progress: 0 as ProjectProgress
  });

  const [showAddClientModal, setShowAddClientModal] = useState(false);
  const [clientForm, setClientForm] = useState({
    name: "", email: "", phone: "", company: "", notes: ""
  });

  const [showAddTeamModal, setShowAddTeamModal] = useState(false);
  const [teamForm, setTeamForm] = useState({
    name: "", role: "Developer" as any, email: "", phone: ""
  });

  const [showAddInvoiceModal, setShowAddInvoiceModal] = useState(false);
  const [invoiceForm, setInvoiceForm] = useState({
    clientId: "", projectId: "", amount: 0, dueDate: ""
  });

  const [showAddContractModal, setShowAddContractModal] = useState(false);
  const [contractForm, setContractForm] = useState({
    name: "", clientId: "", projectId: "", fileName: "", expiryDate: ""
  });

  // ==========================================
  // PROFILE UPDATE STATES & HANDLERS
  // ==========================================
  const [profileName, setProfileName] = useState(username);
  const [profilePassword, setProfilePassword] = useState("");
  const [profileConfirmPassword, setProfileConfirmPassword] = useState("");
  const [profileStatusMsg, setProfileStatusMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [profileIsSaving, setProfileIsSaving] = useState(false);

  useEffect(() => {
    setProfileName(username);
  }, [username]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileStatusMsg(null);
    setProfileIsSaving(true);

    try {
      if (!profileName.trim()) {
        throw new Error("Display name cannot be empty.");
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
          if (profileErr) throw profileErr;

          await supabase
            .from("team_members")
            .update({ name: profileName.trim() })
            .eq("profile_id", user.id);
        }
      }

      const adminSession = localStorage.getItem("devengine-admin-session");
      if (adminSession) {
        const parsed = JSON.parse(adminSession);
        const email = parsed.email || "";
        
        if (email) {
          const members = db.getTeamMembers();
          const target = members.find(m => m.email.toLowerCase() === email.toLowerCase());
          if (target) {
            db.updateTeamMember(target.id, { name: profileName.trim() });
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

  // ==========================================
  // CRUD SUBMISSION HANDLERS
  // ==========================================

  const handleAddLead = (e: React.FormEvent) => {
    e.preventDefault();
    db.addLead({
      name: leadForm.name,
      email: leadForm.email,
      phone: leadForm.phone,
      projectType: leadForm.projectType,
      budget: leadForm.budget,
      message: leadForm.message
    });
    setShowAddLeadModal(false);
    setLeadForm({ name: "", email: "", phone: "", projectType: "Website Development", budget: "$10,000 – $25,000", message: "" });
    refreshAllStates();
  };

  const handleConvertLeadToProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showConvertLeadModal) return;

    const lead = showConvertLeadModal;

    // 1. Create client profile
    const client = db.addClient({
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      company: lead.name + " Corp",
      notes: `Auto-enrolled from Lead: ${lead.message || ""}`
    });

    // 2. Create project workspace
    db.addProject({
      name: conversionForm.projectName,
      projectType: lead.projectType,
      clientName: client.name,
      clientEmail: client.email,
      clientPhone: client.phone,
      serviceType: lead.projectType,
      description: lead.message || "Auto-generated project workspace from website inquiry.",
      budget: conversionForm.budget || lead.budget,
      startDate: conversionForm.startDate,
      deadline: conversionForm.deadline,
      assignedTeamMemberId: conversionForm.assignedTeamMemberId || undefined,
      priority: conversionForm.priority,
      status: "Approved",
      progress: 25,
      notes: "Project initiated from qualified lead pipeline."
    });

    // 3. Mark Lead as Converted
    db.updateLead(lead.id, { status: "Converted" });

    setShowConvertLeadModal(null);
    refreshAllStates();
  };

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    db.addProject({
      name: projectForm.name,
      projectType: projectForm.projectType,
      clientName: projectForm.clientName,
      clientEmail: projectForm.clientEmail,
      clientPhone: projectForm.clientPhone,
      serviceType: projectForm.projectType,
      description: projectForm.description,
      budget: projectForm.budget,
      startDate: projectForm.startDate,
      deadline: projectForm.deadline,
      assignedTeamMemberId: projectForm.assignedTeamMemberId || undefined,
      priority: projectForm.priority,
      status: projectForm.status,
      progress: projectForm.progress,
      notes: ""
    });
    setShowAddProjectModal(false);
    refreshAllStates();
  };

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    db.addClient(clientForm);
    setShowAddClientModal(false);
    setClientForm({ name: "", email: "", phone: "", company: "", notes: "" });
    refreshAllStates();
  };

  const handleAddTeamMember = (e: React.FormEvent) => {
    e.preventDefault();
    db.addTeamMember({
      ...teamForm,
      status: "active"
    });
    setShowAddTeamModal(false);
    setTeamForm({ name: "", role: "Developer", email: "", phone: "" });
    refreshAllStates();
  };

  const handleAddInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    db.addInvoice({
      clientId: invoiceForm.clientId,
      projectId: invoiceForm.projectId,
      amount: Number(invoiceForm.amount),
      dueDate: invoiceForm.dueDate,
      status: "Pending"
    });
    setShowAddInvoiceModal(false);
    setInvoiceForm({ clientId: "", projectId: "", amount: 0, dueDate: "" });
    refreshAllStates();
  };

  const handleAddContract = (e: React.FormEvent) => {
    e.preventDefault();
    db.addContract({
      name: contractForm.name,
      clientId: contractForm.clientId,
      projectId: contractForm.projectId,
      fileName: contractForm.fileName || "agreement_draft.pdf",
      status: "Draft",
      expiryDate: contractForm.expiryDate || undefined
    });
    setShowAddContractModal(false);
    setContractForm({ name: "", clientId: "", projectId: "", fileName: "", expiryDate: "" });
    refreshAllStates();
  };

  // ==========================================
  // KANBAN DRAG AND DROP HANDLERS (Native HTML5)
  // ==========================================
  
  const handleDragStart = (e: React.DragEvent, projectId: string) => {
    e.dataTransfer.setData("text/plain", projectId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Required to allow dropping
  };

  const handleDrop = (e: React.DragEvent, targetStatus: ProjectStatus) => {
    e.preventDefault();
    const projectId = e.dataTransfer.getData("text/plain");
    if (!projectId) return;

    db.updateProject(projectId, { status: targetStatus }, username);
    refreshAllStates();
  };

  // Quick helper to move project statuses via click
  const handleQuickMove = (projectId: string, targetStatus: ProjectStatus) => {
    db.updateProject(projectId, { status: targetStatus }, username);
    refreshAllStates();
  };

  const handleStatusFilterChange = (status: string) => {
    setStatusFilter(status);
  };

  // File Upload Simulator
  const [uploadingFileDetails, setUploadingFileDetails] = useState({
    name: "", attachedToType: "project" as "project" | "client" | "lead", attachedToId: ""
  });
  const [showUploadModal, setShowUploadModal] = useState(false);

  const handleFileUploadSimulate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadingFileDetails.name || !uploadingFileDetails.attachedToId) return;

    db.addFileRecord({
      name: uploadingFileDetails.name,
      size: Math.floor(Math.random() * 8000000) + 120000,
      type: "application/pdf",
      attachedToType: uploadingFileDetails.attachedToType as any,
      attachedToId: uploadingFileDetails.attachedToId,
      uploadedBy: username
    });

    setShowUploadModal(false);
    setUploadingFileDetails({ name: "", attachedToType: "project", attachedToId: "" });
    refreshAllStates();
  };

  // Filter lists based on search queries
  const filteredLeads = leads.filter(l => {
    const matchesSearch = l.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          l.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          l.projectType.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "All" || l.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.projectType.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "All" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate Reporting/Overview metrics
  const conversionRate = leads.length > 0 
    ? Math.round((leads.filter(l => l.status === "Converted").length / leads.length) * 100)
    : 0;

  const totalInvoiceRevenue = invoices
    .filter(i => i.status === "Paid")
    .reduce((acc, i) => acc + i.amount, 0);

  const pendingInvoiceRevenue = invoices
    .filter(i => i.status === "Pending")
    .reduce((acc, i) => acc + i.amount, 0);

  return (
    <div 
      className="min-h-screen bg-bg-color text-primary-text-color transition-colors duration-400 selection:bg-accent-color selection:text-background-color flex flex-col font-sans text-left"
    >
      {/* Real-time notification drawer */}
      <AnimatePresence>
        {showNotificationDrawer && (
          <div className="fixed inset-y-0 right-0 z-50 w-full max-w-xs bg-surface-color border-l border-border-color shadow-2xl flex flex-col justify-between">
            <div className="p-5 border-b border-border-color flex items-center justify-between">
              <span className="font-sans font-bold text-sm flex items-center gap-2">
                <Bell className="h-4 w-4 text-accent-color" /> Activity Stream
              </span>
              <button 
                onClick={() => setShowNotificationDrawer(false)}
                className="text-xs text-secondary-text-color hover:text-primary-text-color uppercase font-mono font-bold"
              >
                Close [X]
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {notifications.length === 0 ? (
                <div className="py-12 text-center text-[10px] font-mono text-secondary-text-color">
                  No active operations logged.
                </div>
              ) : (
                notifications.map((n) => (
                  <div 
                    key={n.id} 
                    className={`p-3 border rounded-lg text-xs space-y-1 transition-all ${
                      n.read ? "bg-bg-color/30 border-border-color/60 text-secondary-text-color" : "bg-accent-color/5 border-accent-color/20 text-primary-text-color"
                    }`}
                    onClick={() => {
                      db.markNotificationRead(n.id);
                      refreshAllStates();
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold tracking-wider font-mono text-[8px] uppercase">
                        {n.type}
                      </span>
                      <span className="font-mono text-[7px] text-secondary-text-color">
                        {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <h5 className="font-bold text-primary-text-color">{n.title}</h5>
                    <p className="text-[11px] font-light leading-relaxed text-secondary-text-color">{n.message}</p>
                  </div>
                ))
              )}
            </div>

            <div className="p-4 border-t border-border-color flex gap-2">
              <button
                onClick={() => {
                  db.clearNotifications();
                  refreshAllStates();
                }}
                className="w-full py-2 bg-bg-color border border-border-color hover:bg-surface-hover-color font-mono text-[9px] uppercase tracking-wider font-bold text-secondary-text-color text-center"
              >
                Clear Logs
              </button>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Administrative Frame Grid */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Navigation Rail Sidebar */}
        <aside className="w-64 bg-surface-color border-r border-border-color flex flex-col justify-between hidden md:flex">
          <div>
            {/* Header branding */}
            <div className="p-6 border-b border-border-color flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded bg-accent-color flex items-center justify-center text-background-color font-sans font-black text-xs tracking-tighter">D</div>
                <span className="font-mono text-[10px] font-bold tracking-widest uppercase text-primary-text-color">DEVGEN_SYS</span>
              </div>
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>

            {/* Operator info */}
            <div 
              onClick={() => { setActiveTab("profile"); setSearchQuery(""); }}
              className="px-6 py-4 border-b border-border-color/60 bg-bg-color/20 cursor-pointer transition-all hover:bg-accent-color/10 group"
            >
              <div className="font-sans font-bold text-xs truncate group-hover:text-accent-color transition-colors">{username}</div>
              <div className="font-mono text-[8px] text-secondary-text-color uppercase tracking-wider flex items-center gap-1 mt-0.5">
                <Shield className="h-2.5 w-2.5 text-accent-color group-hover:animate-pulse" /> TERMINAL_ROOT
              </div>
            </div>

            {/* Navigation options */}
            <nav className="p-4 space-y-1 text-xs">
              <span className="block px-3 py-1 font-mono text-[8px] font-bold text-secondary-text-color/50 uppercase tracking-widest mb-1.5">Command Center</span>
              
              <button
                onClick={() => { setActiveTab("reports"); setSearchQuery(""); setStatusFilter("All"); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 transition-all text-left font-sans font-medium rounded-lg cursor-pointer ${activeTab === "reports" ? "bg-accent-color text-background-color shadow-theme-button" : "text-secondary-text-color hover:bg-surface-hover-color hover:text-primary-text-color"}`}
              >
                <BarChart3 className="h-4 w-4" /> Performance Metrics
              </button>

              <button
                onClick={() => { setActiveTab("leads"); setSearchQuery(""); setStatusFilter("All"); }}
                className={`w-full flex items-center justify-between px-3 py-2.5 transition-all text-left font-sans font-medium rounded-lg cursor-pointer ${activeTab === "leads" ? "bg-accent-color text-background-color shadow-theme-button" : "text-secondary-text-color hover:bg-surface-hover-color hover:text-primary-text-color"}`}
              >
                <div className="flex items-center gap-2.5">
                  <UserCheck className="h-4 w-4" /> Leads Pipeline
                </div>
                {leads.filter(l => l.status === "New").length > 0 && (
                  <span className="px-1.5 py-0.5 bg-red-500 text-white rounded font-mono text-[8px] font-bold">
                    {leads.filter(l => l.status === "New").length}
                  </span>
                )}
              </button>

              <button
                onClick={() => { setActiveTab("projects"); setSearchQuery(""); setStatusFilter("All"); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 transition-all text-left font-sans font-medium rounded-lg cursor-pointer ${activeTab === "projects" ? "bg-accent-color text-background-color shadow-theme-button" : "text-secondary-text-color hover:bg-surface-hover-color hover:text-primary-text-color"}`}
              >
                <Briefcase className="h-4 w-4" /> Project Hub
              </button>

              <button
                onClick={() => { setActiveTab("clients"); setSearchQuery(""); setStatusFilter("All"); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 transition-all text-left font-sans font-medium rounded-lg cursor-pointer ${activeTab === "clients" ? "bg-accent-color text-background-color shadow-theme-button" : "text-secondary-text-color hover:bg-surface-hover-color hover:text-primary-text-color"}`}
              >
                <Users className="h-4 w-4" /> Client Roster
              </button>

              <button
                onClick={() => { setActiveTab("team"); setSearchQuery(""); setStatusFilter("All"); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 transition-all text-left font-sans font-medium rounded-lg cursor-pointer ${activeTab === "team" ? "bg-accent-color text-background-color shadow-theme-button" : "text-secondary-text-color hover:bg-surface-hover-color hover:text-primary-text-color"}`}
              >
                <Users className="h-4 w-4" /> Team Directory
              </button>

              <span className="block px-3 py-1 pt-4 font-mono text-[8px] font-bold text-secondary-text-color/50 uppercase tracking-widest mb-1.5">Financial & Legal</span>

              <button
                onClick={() => { setActiveTab("invoices"); setSearchQuery(""); setStatusFilter("All"); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 transition-all text-left font-sans font-medium rounded-lg cursor-pointer ${activeTab === "invoices" ? "bg-accent-color text-background-color shadow-theme-button" : "text-secondary-text-color hover:bg-surface-hover-color hover:text-primary-text-color"}`}
              >
                <DollarSign className="h-4 w-4" /> Statements & Invoices
              </button>

              <button
                onClick={() => { setActiveTab("contracts"); setSearchQuery(""); setStatusFilter("All"); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 transition-all text-left font-sans font-medium rounded-lg cursor-pointer ${activeTab === "contracts" ? "bg-accent-color text-background-color shadow-theme-button" : "text-secondary-text-color hover:bg-surface-hover-color hover:text-primary-text-color"}`}
              >
                <FileText className="h-4 w-4" /> Contracts & Docs
              </button>

              <button
                onClick={() => { setActiveTab("files"); setSearchQuery(""); setStatusFilter("All"); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 transition-all text-left font-sans font-medium rounded-lg cursor-pointer ${activeTab === "files" ? "bg-accent-color text-background-color shadow-theme-button" : "text-secondary-text-color hover:bg-surface-hover-color hover:text-primary-text-color"}`}
              >
                <FileUp className="h-4 w-4" /> Asset Vault (Files)
              </button>

              <button
                onClick={() => { setActiveTab("profile"); setSearchQuery(""); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 transition-all text-left font-sans font-medium rounded-lg cursor-pointer ${activeTab === "profile" ? "bg-accent-color text-background-color shadow-theme-button" : "text-secondary-text-color hover:bg-surface-hover-color hover:text-primary-text-color"}`}
              >
                <Settings className="h-4 w-4" /> Account Settings
              </button>
            </nav>
          </div>

          {/* Theme togglers and Logout bottom sidebar */}
          <div className="p-4 border-t border-border-color bg-bg-color/10 space-y-3">
            <div className="flex items-center justify-between gap-1 border border-border-color/60 p-1 bg-surface-color" style={{ borderRadius: "var(--radius-badge)" }}>
              <button 
                onClick={() => setThemeId("light")}
                className={`flex-1 text-center py-1 text-[9px] font-mono uppercase font-bold rounded cursor-pointer ${activeThemeId === "light" ? "bg-accent-color text-background-color" : "text-secondary-text-color hover:text-primary-text-color"}`}
              >
                Light
              </button>
              <button 
                onClick={() => setThemeId("dark")}
                className={`flex-1 text-center py-1 text-[9px] font-mono uppercase font-bold rounded cursor-pointer ${activeThemeId === "dark" ? "bg-accent-color text-background-color" : "text-secondary-text-color hover:text-primary-text-color"}`}
              >
                Dark
              </button>
            </div>

            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-red-950/20 border border-red-900/30 hover:bg-red-950/40 text-red-400 font-mono text-[9px] uppercase tracking-widest font-bold transition-all duration-200"
              style={{ borderRadius: "var(--radius-button)" }}
            >
              Terminate Session <LogOut className="h-3 w-3" />
            </button>
          </div>
        </aside>

        {/* Primary Page Canvas Area */}
        <div className="flex-1 flex flex-col min-w-0">
          
          {/* Top Navbar */}
          <header className="h-16 border-b border-border-color bg-surface-color/50 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between z-30">
            <div className="flex items-center gap-4">
              {/* Mobile layout toggle trigger */}
              <div className="md:hidden flex items-center gap-2">
                <div className="h-6 w-6 rounded bg-accent-color flex items-center justify-center text-background-color font-sans font-black text-[10px] tracking-tighter">D</div>
                <select 
                  value={activeTab}
                  onChange={(e) => setActiveTab(e.target.value as any)}
                  className="bg-bg-color border border-border-color text-xs p-1 text-primary-text-color font-sans font-bold"
                >
                  <option value="reports">Overview & Reports</option>
                  <option value="leads">Leads Pipeline</option>
                  <option value="projects">Project Hub</option>
                  <option value="clients">Client Roster</option>
                  <option value="team">Team Directory</option>
                  <option value="invoices">Invoices & Statements</option>
                  <option value="contracts">Contracts</option>
                  <option value="files">Asset Files</option>
                  <option value="profile">Account Settings</option>
                </select>
              </div>

              {/* Title Header */}
              <h2 className="font-mono text-[10px] font-bold tracking-widest uppercase text-secondary-text-color hidden md:inline-block">
                WORKSPACE // {activeTab.toUpperCase()}
              </h2>
            </div>

            {/* Quick action bar */}
            <div className="flex items-center gap-4">
              
              {/* Alerts bell trigger */}
              <button 
                onClick={() => setShowNotificationDrawer(true)}
                className="relative p-2 rounded-lg border border-border-color/60 bg-surface-color/50 text-secondary-text-color hover:text-primary-text-color focus:outline-none cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 border border-surface-color" />
                )}
              </button>

              <div className="h-6 w-px bg-border-color" />

              {/* General Add shortcut */}
              <button
                onClick={() => {
                  if (activeTab === "leads") setShowAddLeadModal(true);
                  else if (activeTab === "projects") setShowAddProjectModal(true);
                  else if (activeTab === "clients") setShowAddClientModal(true);
                  else if (activeTab === "team") setShowAddTeamModal(true);
                  else if (activeTab === "invoices") setShowAddInvoiceModal(true);
                  else if (activeTab === "contracts") setShowAddContractModal(true);
                  else if (activeTab === "files") setShowUploadModal(true);
                  else setShowAddLeadModal(true); // default shortcut
                }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-accent-color text-background-color hover:bg-accent-hover-color font-sans text-xs font-bold transition-all duration-200 cursor-pointer shadow-theme-button"
                style={{ borderRadius: "var(--radius-button)" }}
              >
                <Plus className="h-3.5 w-3.5" /> Add New
              </button>
            </div>
          </header>

          {/* Core scrollable body */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">
            
            {/* Search and Filters Strip */}
            {activeTab !== "reports" && activeTab !== "notifications" && (
              <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-surface-color/40 border border-border-color/60 p-4 rounded-xl">
                <div className="relative w-full sm:max-w-xs">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-secondary-text-color/50">
                    <Search className="h-3.5 w-3.5" />
                  </span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Refine search queries..."
                    className="w-full bg-bg-color border border-border-color pl-9 pr-4 py-1.5 text-xs text-primary-text-color placeholder-secondary-text-color/40 focus:outline-none focus:border-accent-color transition-colors"
                    style={{ borderRadius: "var(--radius-button)" }}
                  />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                  <span className="font-mono text-[8px] font-bold text-secondary-text-color uppercase tracking-wider flex items-center gap-1">
                    <Filter className="h-3 w-3" /> Filters:
                  </span>
                  
                  {activeTab === "leads" && (
                    <div className="flex gap-1 font-mono text-[8px] font-bold uppercase">
                      {["All", "New", "Contacted", "Proposal Sent", "Converted", "Lost"].map((st) => (
                        <button
                          key={st}
                          onClick={() => handleStatusFilterChange(st)}
                          className={`px-2 py-1 border transition-all rounded ${statusFilter === st ? "bg-accent-color text-background-color border-accent-color" : "bg-surface-color border-border-color text-secondary-text-color hover:text-primary-text-color"}`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  )}

                  {activeTab === "projects" && (
                    <div className="flex gap-1 items-center justify-between w-full">
                      <div className="flex gap-1 font-mono text-[8px] font-bold uppercase">
                        {["All", "Inquiry", "Approved", "Planning", "Design", "Development", "Completed"].map((st) => (
                          <button
                            key={st}
                            onClick={() => handleStatusFilterChange(st)}
                            className={`px-2 py-1 border transition-all rounded ${statusFilter === st ? "bg-accent-color text-background-color border-accent-color" : "bg-surface-color border-border-color text-secondary-text-color hover:text-primary-text-color"}`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>

                      <div className="h-5 w-px bg-border-color mx-2 hidden sm:block" />

                      {/* Project view selector */}
                      <div className="flex items-center gap-1 border border-border-color/60 p-0.5 rounded bg-surface-color">
                        <button
                          onClick={() => setProjectViewMode("kanban")}
                          className={`p-1 rounded cursor-pointer ${projectViewMode === "kanban" ? "bg-accent-color/15 text-accent-color" : "text-secondary-text-color"}`}
                          title="Kanban Board view"
                        >
                          <KanbanSquare className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setProjectViewMode("table")}
                          className={`p-1 rounded cursor-pointer ${projectViewMode === "table" ? "bg-accent-color/15 text-accent-color" : "text-secondary-text-color"}`}
                          title="Table spreadsheet view"
                        >
                          <Table2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB CONTENTS */}
            <AnimatePresence mode="wait">
              
              {/* TAB 1: REPORTS DASHBOARD */}
              {activeTab === "reports" && (
                <motion.div
                  key="reports"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  {/* Reporting Header banner */}
                  <div className="bg-surface-color border border-border-color p-6 rounded-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="absolute inset-0 z-0 opacity-5 pointer-events-none" style={{
                      backgroundImage: "radial-gradient(var(--accent-color) 1px, transparent 1px)",
                      backgroundSize: "24px 24px"
                    }}></div>

                    <div className="relative z-10 space-y-1">
                      <div className="flex items-center gap-1.5 font-mono text-[9px] font-bold text-accent-color uppercase tracking-widest">
                        <Sparkles className="h-3.5 w-3.5" /> Core Analytics Telemetry
                      </div>
                      <h3 className="font-sans font-bold text-lg text-primary-text-color">Live Performance Operations</h3>
                      <p className="text-[11px] text-secondary-text-color font-light leading-relaxed max-w-xl">
                        A dynamic overview aggregating sales volume, conversion velocities, resources allocation metrics, and active project timelines.
                      </p>
                    </div>

                    <div className="relative z-10 flex gap-4 text-xs">
                      <div className="bg-bg-color border border-border-color/60 px-4 py-2 rounded-lg">
                        <span className="block font-mono text-[8px] font-bold uppercase text-secondary-text-color">CONVERSION RATE</span>
                        <span className="font-sans font-extrabold text-base text-accent-color">{conversionRate}%</span>
                      </div>
                      <div className="bg-bg-color border border-border-color/60 px-4 py-2 rounded-lg">
                        <span className="block font-mono text-[8px] font-bold uppercase text-secondary-text-color">TOTAL SALES</span>
                        <span className="font-sans font-extrabold text-base text-emerald-500">${totalInvoiceRevenue.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Primary charts deck */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    
                    {/* SVG Chart 1: Revenue Velocity over Time */}
                    <div className="bg-surface-color border border-border-color p-6 rounded-xl space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-border-color/60">
                        <span className="font-mono text-[9px] font-bold text-accent-color uppercase tracking-widest flex items-center gap-1.5">
                          <TrendingUp className="h-3.5 w-3.5" /> Chart // Revenue velocity
                        </span>
                        <span className="font-sans font-semibold text-xs text-primary-text-color">${(totalInvoiceRevenue + pendingInvoiceRevenue).toLocaleString()} Target</span>
                      </div>
                      
                      {/* Interactive SVG bar chart rendering */}
                      <div className="h-48 flex items-end justify-between px-2 pt-4 font-mono text-[8px]">
                        {[
                          { month: "Jan", val: 12000, color: "var(--border-color)" },
                          { month: "Feb", val: 19000, color: "var(--border-color)" },
                          { month: "Mar", val: 24000, color: "var(--border-color)" },
                          { month: "Apr", val: 31000, color: "var(--border-color)" },
                          { month: "May", val: 42000, color: "var(--accent-color)" },
                          { month: "Jun", val: totalInvoiceRevenue, color: "var(--accent-color)" }
                        ].map((m, idx) => {
                          const maxVal = 60000;
                          const heightPct = (m.val / maxVal) * 100;
                          return (
                            <div key={idx} className="flex flex-col items-center flex-1 h-full justify-end group cursor-pointer relative">
                              {/* Hover tooltip */}
                              <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 bg-primary-text-color text-background-color text-[8px] font-bold px-2 py-0.5 rounded transition-all whitespace-nowrap z-10 pointer-events-none">
                                ${m.val.toLocaleString()}
                              </div>
                              {/* Bar */}
                              <div 
                                className="w-8 hover:opacity-80 transition-all rounded-t" 
                                style={{ 
                                  height: `${heightPct}%`, 
                                  backgroundColor: m.color,
                                  border: "1px solid var(--border-color)"
                                }} 
                              />
                              <span className="mt-2 text-secondary-text-color font-bold uppercase">{m.month}</span>
                            </div>
                          );
                        })}
                      </div>
                      <p className="text-[10px] text-secondary-text-color text-center font-light leading-relaxed">
                        Visualizing combined statements values (inclusive of outstanding active ledger lines).
                      </p>
                    </div>

                    {/* SVG Chart 2: Service Popularity Breakdown */}
                    <div className="bg-surface-color border border-border-color p-6 rounded-xl space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-border-color/60">
                        <span className="font-mono text-[9px] font-bold text-accent-color uppercase tracking-widest flex items-center gap-1.5">
                          <Briefcase className="h-3.5 w-3.5" /> Chart // Service Performance
                        </span>
                        <span className="font-sans font-semibold text-xs text-primary-text-color">{projects.length} Commits</span>
                      </div>

                      {/* Custom list rating bar metrics */}
                      <div className="space-y-3.5 py-2 font-sans">
                        {[
                          { name: "Web Application Development", val: projects.filter(p => p.projectType === "Web Application Development").length, count: 5 },
                          { name: "AI Automation", val: projects.filter(p => p.projectType === "AI Automation").length, count: 4 },
                          { name: "UI/UX Design", val: projects.filter(p => p.projectType === "UI/UX Design").length, count: 3 },
                          { name: "Mobile App Development", val: projects.filter(p => p.projectType === "Mobile App Development").length, count: 2 }
                        ].map((serv, idx) => {
                          const totalProjectsCount = projects.length || 1;
                          const fillPct = (serv.val / totalProjectsCount) * 100;
                          return (
                            <div key={idx} className="space-y-1">
                              <div className="flex justify-between items-center text-xs">
                                <span className="font-semibold text-primary-text-color truncate max-w-xs">{serv.name}</span>
                                <span className="font-mono text-[10px] font-bold text-secondary-text-color">{serv.val} projects</span>
                              </div>
                              <div className="h-1.5 bg-bg-color rounded-full overflow-hidden">
                                <div className="h-full bg-accent-color rounded-full" style={{ width: `${Math.max(fillPct, 15)}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                </motion.div>
              )}

              {/* TAB 2: LEADS PIPELINE */}
              {activeTab === "leads" && (
                <motion.div
                  key="leads"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  {/* Table element */}
                  <div className="bg-surface-color border border-border-color rounded-xl p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-border-color mb-5 gap-3">
                      <div>
                        <h2 className="font-sans font-bold text-base text-primary-text-color">Inquiries Registry</h2>
                        <p className="text-[11px] text-secondary-text-color mt-0.5">Qualified entries captured through the front-facing website portals.</p>
                      </div>
                      <button
                        onClick={() => setShowAddLeadModal(true)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-accent-color text-background-color hover:bg-accent-hover-color font-mono text-[9px] uppercase tracking-wider font-bold rounded"
                      >
                        Capture Manually <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {filteredLeads.length === 0 ? (
                      <div className="text-center py-12 text-xs text-secondary-text-color font-light">
                        No active leads registered in this search.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full font-sans text-xs">
                          <thead>
                            <tr className="border-b border-border-color font-mono text-[9px] text-secondary-text-color uppercase tracking-wider text-left">
                              <th className="pb-3 font-bold">Prospect</th>
                              <th className="pb-3 font-bold">Service Requested</th>
                              <th className="pb-3 font-bold">Budget Span</th>
                              <th className="pb-3 font-bold">Captured At</th>
                              <th className="pb-3 font-bold">Pipeline Status</th>
                              <th className="pb-3 font-bold text-right">Gateways</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border-color/60">
                            {filteredLeads.map((lead) => (
                              <tr key={lead.id} className="hover:bg-surface-hover-color/30 transition-colors">
                                <td className="py-4 pr-3">
                                  <div className="font-bold text-primary-text-color flex items-center gap-1.5">
                                    {lead.name}
                                    {lead.status === "New" && (
                                      <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                                    )}
                                  </div>
                                  <div className="text-[10px] text-secondary-text-color font-light flex items-center gap-1 mt-0.5">
                                    <Mail className="h-3 w-3" /> {lead.email}
                                  </div>
                                </td>
                                <td className="py-4 pr-3 text-secondary-text-color font-medium">{lead.projectType}</td>
                                <td className="py-4 pr-3 font-mono text-[10px] text-secondary-text-color">{lead.budget}</td>
                                <td className="py-4 pr-3 font-mono text-[10px] text-secondary-text-color">
                                  {new Date(lead.timestamp).toLocaleDateString()}
                                </td>
                                <td className="py-4 pr-3">
                                  <select 
                                    className={`px-2 py-1 text-[9px] font-mono font-bold uppercase rounded border ${
                                      lead.status === "New" ? "bg-red-950/40 border-red-900/50 text-red-400" :
                                      lead.status === "Converted" ? "bg-emerald-950/40 border-emerald-900/50 text-emerald-400" :
                                      lead.status === "Proposal Sent" ? "bg-indigo-950/40 border-indigo-900/50 text-indigo-400" :
                                      "bg-slate-900 border-slate-800 text-slate-400"
                                    }`}
                                    value={lead.status}
                                    onChange={(e) => {
                                      db.updateLead(lead.id, { status: e.target.value as any });
                                      refreshAllStates();
                                    }}
                                  >
                                    {["New", "Contacted", "Qualified", "Proposal Sent", "Converted", "Lost"].map((st) => (
                                      <option key={st} value={st} className="bg-surface-color text-primary-text-color">{st}</option>
                                    ))}
                                  </select>
                                </td>
                                <td className="py-4 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    {lead.status !== "Converted" && (
                                      <button
                                        onClick={() => {
                                          setConversionForm({
                                            projectName: `${lead.name} ${lead.projectType} Build`,
                                            budget: lead.budget,
                                            startDate: new Date().toISOString().split("T")[0],
                                            deadline: new Date(Date.now() + 45 * 86400000).toISOString().split("T")[0],
                                            assignedTeamMemberId: "",
                                            priority: "Medium"
                                          });
                                          setShowConvertLeadModal(lead);
                                        }}
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-accent-color/10 border border-accent-color/20 text-accent-color hover:bg-accent-color/20 rounded font-mono text-[9px] uppercase font-bold tracking-wider"
                                      >
                                        Convert Project <ArrowRight className="h-3 w-3" />
                                      </button>
                                    )}
                                    <button
                                      onClick={() => {
                                        if (confirm("Confirm hard removal of this prospect record?")) {
                                          db.deleteLead(lead.id);
                                          refreshAllStates();
                                        }
                                      }}
                                      className="p-1.5 hover:bg-red-950/20 text-secondary-text-color hover:text-red-400 rounded transition-colors cursor-pointer"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* TAB 3: PROJECTS HUB */}
              {activeTab === "projects" && (
                <motion.div
                  key="projects"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  {/* Action block banner */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-sans font-bold text-lg text-primary-text-color">Production Workspaces</h2>
                      <p className="text-[11px] text-secondary-text-color mt-0.5">Review, reorganize, and update status codes on active engineering files.</p>
                    </div>
                    <button
                      onClick={() => setShowAddProjectModal(true)}
                      className="flex items-center gap-1 px-3 py-2 bg-accent-color text-background-color hover:bg-accent-hover-color font-mono text-[9px] uppercase tracking-wider font-bold rounded shadow-theme-button"
                    >
                      Provision Workspace <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {filteredProjects.length === 0 ? (
                    <div className="text-center py-12 text-xs text-secondary-text-color font-light">
                      No matching projects registered.
                    </div>
                  ) : (
                    projectViewMode === "table" ? (
                      /* Table layout view */
                      <div className="bg-surface-color border border-border-color rounded-xl p-6">
                        <div className="overflow-x-auto">
                          <table className="w-full font-sans text-xs">
                            <thead>
                              <tr className="border-b border-border-color font-mono text-[9px] text-secondary-text-color uppercase tracking-wider text-left">
                                <th className="pb-3 font-bold">Project File</th>
                                <th className="pb-3 font-bold">Client Sponsor</th>
                                <th className="pb-3 font-bold">Budget Spec</th>
                                <th className="pb-3 font-bold">Target Date</th>
                                <th className="pb-3 font-bold">Progress</th>
                                <th className="pb-3 font-bold">Status</th>
                                <th className="pb-3 font-bold text-right">Delete</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border-color/60">
                              {filteredProjects.map((proj) => (
                                <tr key={proj.id} className="hover:bg-surface-hover-color/30 transition-colors">
                                  <td className="py-4 pr-3">
                                    <div className="font-bold text-primary-text-color">{proj.name}</div>
                                    <div className="text-[10px] text-secondary-text-color font-mono mt-0.5 uppercase tracking-wider">
                                      ID: {proj.id.split("_")[1]} // {proj.projectType}
                                    </div>
                                  </td>
                                  <td className="py-4 pr-3 text-secondary-text-color">
                                    {proj.clientName}
                                  </td>
                                  <td className="py-4 pr-3 font-mono text-[10px] text-secondary-text-color">{proj.budget}</td>
                                  <td className="py-4 pr-3 font-mono text-[10px] text-secondary-text-color">{proj.deadline}</td>
                                  <td className="py-4 pr-3">
                                    <div className="flex items-center gap-2">
                                      <select
                                        className="bg-bg-color border border-border-color text-[10px] p-1 text-primary-text-color rounded"
                                        value={proj.progress}
                                        onChange={(e) => {
                                          db.updateProject(proj.id, { progress: Number(e.target.value) as any }, username);
                                          refreshAllStates();
                                        }}
                                      >
                                        {[0, 25, 50, 75, 100].map(pct => (
                                          <option key={pct} value={pct}>{pct}%</option>
                                        ))}
                                      </select>
                                    </div>
                                  </td>
                                  <td className="py-4 pr-3">
                                    <select
                                      className={`px-2 py-1 text-[9px] font-mono font-bold uppercase rounded border ${
                                        proj.status === "Completed" ? "bg-emerald-950/40 border-emerald-900/50 text-emerald-400" :
                                        proj.status === "Development" ? "bg-indigo-950/40 border-indigo-900/50 text-indigo-400" :
                                        "bg-slate-900 border-slate-800 text-slate-400"
                                      }`}
                                      value={proj.status}
                                      onChange={(e) => {
                                        db.updateProject(proj.id, { status: e.target.value as any }, username);
                                        refreshAllStates();
                                      }}
                                    >
                                      {["Inquiry", "Approved", "Planning", "Design", "Development", "Testing", "Client Review", "Completed"].map(st => (
                                        <option key={st} value={st}>{st}</option>
                                      ))}
                                    </select>
                                  </td>
                                  <td className="py-4 text-right">
                                    <button
                                      onClick={() => {
                                        if (confirm("Confirm hard deletion of this project folder?")) {
                                          db.deleteProject(proj.id);
                                          refreshAllStates();
                                        }
                                      }}
                                      className="p-1.5 hover:bg-red-950/20 text-secondary-text-color hover:text-red-400 rounded transition-colors cursor-pointer"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : (
                      /* KANBAN CARD BOARD WITH NATIVE HTML5 DRAG AND DROP */
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto pb-4">
                        {[
                          { id: "Planning" as ProjectStatus, title: "Planning & Scoping" },
                          { id: "Design" as ProjectStatus, title: "Design Systems" },
                          { id: "Development" as ProjectStatus, title: "Development" },
                          { id: "Testing" as ProjectStatus, title: "Testing & Review" }
                        ].map((col) => {
                          const colProjects = filteredProjects.filter(p => p.status === col.id);
                          return (
                            <div 
                              key={col.id} 
                              className="bg-surface-color border border-border-color p-4 rounded-xl flex flex-col space-y-4 min-h-[400px] transition-colors"
                              onDragOver={handleDragOver}
                              onDrop={(e) => handleDrop(e, col.id)}
                            >
                              {/* Header column */}
                              <div className="pb-2 border-b border-border-color/60 flex items-center justify-between">
                                <span className="font-mono text-[9px] font-bold text-accent-color uppercase tracking-wider">
                                  {col.title}
                                </span>
                                <span className="px-2 py-0.5 bg-bg-color border border-border-color rounded text-[9px] font-mono text-secondary-text-color font-bold">
                                  {colProjects.length}
                                </span>
                              </div>

                              {/* Container cards */}
                              <div className="flex-1 space-y-3">
                                {colProjects.length === 0 ? (
                                  <div className="h-full border border-dashed border-border-color/40 rounded-lg flex items-center justify-center p-8 text-center text-[10px] text-secondary-text-color/50 font-mono">
                                    DRAG_CARDS_HERE
                                  </div>
                                ) : (
                                  colProjects.map((proj) => (
                                    <div
                                      key={proj.id}
                                      draggable
                                      onDragStart={(e) => handleDragStart(e, proj.id)}
                                      className="bg-bg-color/50 border border-border-color hover:border-accent-color/60 p-4 rounded-lg space-y-3 cursor-grab active:cursor-grabbing transition-all duration-200 group relative"
                                    >
                                      <div>
                                        <div className="font-sans font-bold text-xs text-primary-text-color group-hover:text-accent-color transition-colors leading-tight">
                                          {proj.name}
                                        </div>
                                        <div className="font-mono text-[7px] text-secondary-text-color uppercase tracking-widest mt-1">
                                          {proj.projectType}
                                        </div>
                                      </div>

                                      {/* Mini Progress meter */}
                                      <div>
                                        <div className="flex justify-between font-mono text-[7px] font-bold text-secondary-text-color/80 mb-1">
                                          <span>PROGRESS</span>
                                          <span>{proj.progress}%</span>
                                        </div>
                                        <div className="h-1.5 bg-bg-color border border-border-color/60 p-0.5 rounded-full overflow-hidden">
                                          <div className="h-full bg-accent-color rounded-full transition-all duration-300" style={{ width: `${proj.progress}%` }} />
                                        </div>
                                      </div>

                                      {/* Card details */}
                                      <div className="flex items-center justify-between font-mono text-[7px] text-secondary-text-color/70 border-t border-border-color/40 pt-2.5">
                                        <span className="truncate max-w-[80px] font-sans text-[8px] text-primary-text-color font-semibold">
                                          {proj.clientName}
                                        </span>
                                        <span className="bg-bg-color border border-border-color px-1.5 py-0.5 rounded text-[7px] font-bold font-mono">
                                          {proj.priority}
                                        </span>
                                      </div>

                                      {/* Quick status controls on hover to make touch easier */}
                                      <div className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity flex gap-0.5">
                                        <select
                                          className="bg-surface-color border border-border-color text-[8px] p-0.5 text-primary-text-color font-mono"
                                          value={proj.status}
                                          onChange={(e) => handleQuickMove(proj.id, e.target.value as ProjectStatus)}
                                        >
                                          {["Planning", "Design", "Development", "Testing", "Completed"].map(st => (
                                            <option key={st} value={st}>{st}</option>
                                          ))}
                                        </select>
                                      </div>
                                    </div>
                                  ))
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )
                  )}
                </motion.div>
              )}

              {/* TAB 4: CLIENTS */}
              {activeTab === "clients" && (
                <motion.div
                  key="clients"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <div className="bg-surface-color border border-border-color rounded-xl p-6">
                    <div className="flex justify-between items-center pb-4 border-b border-border-color mb-5">
                      <div>
                        <h2 className="font-sans font-bold text-base text-primary-text-color">Sponsors Directory</h2>
                        <p className="text-[11px] text-secondary-text-color mt-0.5">Contact parameters, connected accounts, and metadata directories.</p>
                      </div>
                      <button
                        onClick={() => setShowAddClientModal(true)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-accent-color text-background-color hover:bg-accent-hover-color font-mono text-[9px] uppercase tracking-wider font-bold rounded"
                      >
                        Enroll Client <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {clients.length === 0 ? (
                      <div className="text-center py-12 text-xs text-secondary-text-color font-light">
                        No clients currently enrolled.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {clients.map((cli) => (
                          <div key={cli.id} className="border border-border-color bg-bg-color/10 p-5 rounded-lg space-y-4">
                            <div>
                              <h4 className="font-sans font-bold text-sm text-primary-text-color">{cli.name}</h4>
                              <p className="text-xs text-secondary-text-color font-medium mt-0.5">{cli.company || "N/A"}</p>
                            </div>

                            <div className="space-y-1.5 font-sans text-xs text-secondary-text-color border-t border-b border-border-color/60 py-3">
                              <div className="flex items-center gap-2">
                                <Mail className="h-3.5 w-3.5 text-accent-color/60" /> {cli.email}
                              </div>
                              {cli.phone && (
                                <div className="flex items-center gap-2">
                                  <Phone className="h-3.5 w-3.5 text-accent-color/60" /> {cli.phone}
                                </div>
                              )}
                            </div>

                            {cli.notes && (
                              <p className="text-[11px] text-secondary-text-color/85 leading-relaxed font-light">
                                Notes: {cli.notes}
                              </p>
                            )}

                            <div className="flex items-center justify-between text-[10px] font-mono text-secondary-text-color/70 pt-1.5">
                              <span>Enrolled: {new Date(cli.created_at).toLocaleDateString()}</span>
                              <button
                                onClick={() => {
                                  if (confirm("Confirm removal of this client profile? All records will be archived.")) {
                                    db.deleteClient(cli.id);
                                    refreshAllStates();
                                  }
                                }}
                                className="text-red-400 hover:text-red-300 font-bold uppercase"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* TAB 5: TEAM */}
              {activeTab === "team" && (
                <motion.div
                  key="team"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <div className="bg-surface-color border border-border-color rounded-xl p-6">
                    <div className="flex justify-between items-center pb-4 border-b border-border-color mb-5">
                      <div>
                        <h2 className="font-sans font-bold text-base text-primary-text-color">Staff Directory</h2>
                        <p className="text-[11px] text-secondary-text-color mt-0.5">Internal agency participants, roles, and authorization keys.</p>
                      </div>
                      <button
                        onClick={() => setShowAddTeamModal(true)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-accent-color text-background-color hover:bg-accent-hover-color font-mono text-[9px] uppercase tracking-wider font-bold rounded"
                      >
                        Enroll Member <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {teamMembers.length === 0 ? (
                      <div className="text-center py-12 text-xs text-secondary-text-color font-light">
                        No team profiles found.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {teamMembers.map((tm) => (
                          <div key={tm.id} className="border border-border-color bg-bg-color/10 p-5 rounded-lg space-y-4">
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="font-sans font-bold text-sm text-primary-text-color">{tm.name}</h4>
                                <span className="inline-block px-2 py-0.5 bg-accent-color/10 border border-accent-color/20 text-accent-color font-mono text-[8px] font-bold uppercase tracking-widest rounded-full mt-1">
                                  {tm.role}
                                </span>
                              </div>
                              <span className={`h-2.5 w-2.5 rounded-full ${tm.status === "active" ? "bg-emerald-500" : "bg-red-500"}`} />
                            </div>

                            <div className="space-y-1.5 font-sans text-xs text-secondary-text-color border-t border-border-color/60 pt-3">
                              <div className="flex items-center gap-2">
                                <Mail className="h-3.5 w-3.5 text-accent-color/60" /> {tm.email}
                              </div>
                              {tm.phone && (
                                <div className="flex items-center gap-2">
                                  <Phone className="h-3.5 w-3.5 text-accent-color/60" /> {tm.phone}
                                </div>
                              )}
                            </div>

                            <div className="flex items-center justify-between text-[10px] font-mono text-secondary-text-color/70 pt-1.5">
                              <span className="uppercase">STATUS: {tm.status}</span>
                              <button
                                onClick={() => {
                                  if (confirm("Confirm removal of this team profile?")) {
                                    db.deleteTeamMember(tm.id);
                                    refreshAllStates();
                                  }
                                }}
                                className="text-red-400 hover:text-red-300 font-bold uppercase"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* TAB 6: INVOICES */}
              {activeTab === "invoices" && (
                <motion.div
                  key="invoices"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <div className="bg-surface-color border border-border-color rounded-xl p-6">
                    <div className="flex justify-between items-center pb-4 border-b border-border-color mb-5">
                      <div>
                        <h2 className="font-sans font-bold text-base text-primary-text-color">Financial Ledger</h2>
                        <p className="text-[11px] text-secondary-text-color mt-0.5">Receipt logs, due dates, outstanding fees, and client billing lines.</p>
                      </div>
                      <button
                        onClick={() => setShowAddInvoiceModal(true)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-accent-color text-background-color hover:bg-accent-hover-color font-mono text-[9px] uppercase tracking-wider font-bold rounded"
                      >
                        Draft Invoice <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {invoices.length === 0 ? (
                      <div className="text-center py-12 text-xs text-secondary-text-color font-light">
                        No financial statements issued yet.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full font-sans text-xs">
                          <thead>
                            <tr className="border-b border-border-color font-mono text-[9px] text-secondary-text-color uppercase tracking-wider text-left">
                              <th className="pb-3 font-bold">Invoice ID</th>
                              <th className="pb-3 font-bold">Client Target</th>
                              <th className="pb-3 font-bold">Total Amount</th>
                              <th className="pb-3 font-bold">Due Date</th>
                              <th className="pb-3 font-bold">Status</th>
                              <th className="pb-3 font-bold text-right">Delete</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border-color/60">
                            {invoices.map((inv) => {
                              const cli = clients.find(c => c.id === inv.clientId);
                              const proj = projects.find(p => p.id === inv.projectId);
                              return (
                                <tr key={inv.id} className="hover:bg-surface-hover-color/30 transition-colors">
                                  <td className="py-4 pr-3 font-mono text-xs text-primary-text-color font-bold">
                                    {inv.id}
                                    <div className="font-sans font-light text-[10px] text-secondary-text-color mt-0.5">Project: {proj?.name || "N/A"}</div>
                                  </td>
                                  <td className="py-4 pr-3 text-secondary-text-color">
                                    {cli?.name || "External Sponsor"}
                                    <div className="text-[9px] font-mono text-secondary-text-color/70 mt-0.5">{cli?.company}</div>
                                  </td>
                                  <td className="py-4 pr-3 font-sans font-extrabold text-primary-text-color">
                                    ${inv.amount.toLocaleString()}
                                  </td>
                                  <td className="py-4 pr-3 font-mono text-secondary-text-color">{inv.dueDate}</td>
                                  <td className="py-4 pr-3">
                                    <select
                                      className={`px-2 py-1 text-[9px] font-mono font-bold uppercase rounded border ${
                                        inv.status === "Paid" ? "bg-emerald-950/40 border-emerald-900/50 text-emerald-400" :
                                        inv.status === "Pending" ? "bg-amber-950/40 border-amber-900/50 text-amber-400" :
                                        inv.status === "Overdue" ? "bg-red-950/40 border-red-900/50 text-red-400" :
                                        "bg-slate-900 border-slate-800 text-slate-400"
                                      }`}
                                      value={inv.status}
                                      onChange={(e) => {
                                        db.updateInvoice(inv.id, { status: e.target.value as any });
                                        refreshAllStates();
                                      }}
                                    >
                                      {["Draft", "Pending", "Paid", "Overdue", "Cancelled"].map(st => (
                                        <option key={st} value={st}>{st}</option>
                                      ))}
                                    </select>
                                  </td>
                                  <td className="py-4 text-right">
                                    <button
                                      onClick={() => {
                                        if (confirm("Confirm removal of this invoice record?")) {
                                          db.deleteInvoice(inv.id);
                                          refreshAllStates();
                                        }
                                      }}
                                      className="p-1.5 hover:bg-red-950/20 text-secondary-text-color hover:text-red-400 rounded transition-colors cursor-pointer"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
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

              {/* TAB 7: CONTRACTS */}
              {activeTab === "contracts" && (
                <motion.div
                  key="contracts"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <div className="bg-surface-color border border-border-color rounded-xl p-6">
                    <div className="flex justify-between items-center pb-4 border-b border-border-color mb-5">
                      <div>
                        <h2 className="font-sans font-bold text-base text-primary-text-color">Statements of Work (SOW)</h2>
                        <p className="text-[11px] text-secondary-text-color mt-0.5">Manage legally binding scope details, signed signatures, and agreements.</p>
                      </div>
                      <button
                        onClick={() => setShowAddContractModal(true)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-accent-color text-background-color hover:bg-accent-hover-color font-mono text-[9px] uppercase tracking-wider font-bold rounded"
                      >
                        Draft Contract <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {contracts.length === 0 ? (
                      <div className="text-center py-12 text-xs text-secondary-text-color font-light">
                        No active legal documents drafted.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full font-sans text-xs">
                          <thead>
                            <tr className="border-b border-border-color font-mono text-[9px] text-secondary-text-color uppercase tracking-wider text-left">
                              <th className="pb-3 font-bold">Document Name</th>
                              <th className="pb-3 font-bold">Client Target</th>
                              <th className="pb-3 font-bold">Contract File</th>
                              <th className="pb-3 font-bold">Status</th>
                              <th className="pb-3 font-bold text-right">Delete</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border-color/60">
                            {contracts.map((con) => {
                              const cli = clients.find(c => c.id === con.clientId);
                              const proj = projects.find(p => p.id === con.projectId);
                              return (
                                <tr key={con.id} className="hover:bg-surface-hover-color/30 transition-colors">
                                  <td className="py-4 pr-3">
                                    <div className="font-bold text-primary-text-color">{con.name}</div>
                                    <div className="text-[10px] text-secondary-text-color font-light mt-0.5">Project: {proj?.name || "Global Scope"}</div>
                                  </td>
                                  <td className="py-4 pr-3 text-secondary-text-color">{cli?.name || "N/A"}</td>
                                  <td className="py-4 pr-3 font-mono text-[10px] text-secondary-text-color/80">{con.fileName}</td>
                                  <td className="py-4 pr-3">
                                    <select
                                      className={`px-2 py-1 text-[9px] font-mono font-bold uppercase rounded border ${
                                        con.status === "Signed" ? "bg-emerald-950/40 border-emerald-900/50 text-emerald-400" :
                                        con.status === "Sent" ? "bg-indigo-950/40 border-indigo-900/50 text-indigo-400" :
                                        "bg-slate-900 border-slate-800 text-slate-400"
                                      }`}
                                      value={con.status}
                                      onChange={(e) => {
                                        db.updateContract(con.id, { 
                                          status: e.target.value as any,
                                          signedDate: e.target.value === "Signed" ? new Date().toISOString() : undefined
                                        });
                                        refreshAllStates();
                                      }}
                                    >
                                      {["Draft", "Sent", "Signed", "Expired", "Cancelled"].map(st => (
                                        <option key={st} value={st}>{st}</option>
                                      ))}
                                    </select>
                                  </td>
                                  <td className="py-4 text-right">
                                    <button
                                      onClick={() => {
                                        if (confirm("Confirm removal of this SOW?")) {
                                          db.deleteContract(con.id);
                                          refreshAllStates();
                                        }
                                      }}
                                      className="p-1.5 hover:bg-red-950/20 text-secondary-text-color hover:text-red-400 rounded transition-colors cursor-pointer"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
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

              {/* TAB 8: FILES */}
              {activeTab === "files" && (
                <motion.div
                  key="files"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <div className="bg-surface-color border border-border-color rounded-xl p-6">
                    <div className="flex justify-between items-center pb-4 border-b border-border-color mb-5">
                      <div>
                        <h2 className="font-sans font-bold text-base text-primary-text-color">Shared Digital Repository</h2>
                        <p className="text-[11px] text-secondary-text-color mt-0.5">Aggregate digital specs, branding palettes, and compiled PDF folders.</p>
                      </div>
                      <button
                        onClick={() => setShowUploadModal(true)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-accent-color text-background-color hover:bg-accent-hover-color font-mono text-[9px] uppercase tracking-wider font-bold rounded"
                      >
                        Register Asset <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {files.length === 0 ? (
                      <div className="text-center py-12 text-xs text-secondary-text-color font-light">
                        No digital files uploaded to repository.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {files.map((file) => (
                          <div key={file.id} className="border border-border-color bg-bg-color/30 p-4 rounded-lg flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3 min-w-0">
                              <div className="p-2.5 bg-accent-color/10 border border-accent-color/20 text-accent-color rounded">
                                <FileIcon className="h-5 w-5" />
                              </div>
                              <div className="min-w-0">
                                <h4 className="font-sans font-bold text-xs text-primary-text-color truncate">{file.name}</h4>
                                <p className="text-[10px] text-secondary-text-color font-mono mt-0.5 uppercase">
                                  {(file.size / 1000000).toFixed(2)} MB • {file.type.split("/")[1]?.toUpperCase() || "PDF"}
                                </p>
                                <p className="text-[9px] text-secondary-text-color font-mono mt-1">
                                  Attached to: <span className="font-bold text-primary-text-color uppercase">{file.attachedToType}</span> ID: {file.attachedToId.split("_")[1] || file.attachedToId.substr(0, 5)}
                                </p>
                              </div>
                            </div>
                            
                             <button
                              onClick={() => {
                                db.deleteFileRecord(file.id);
                                refreshAllStates();
                              }}
                              className="p-1.5 hover:bg-red-950/20 text-secondary-text-color hover:text-red-400 rounded transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* TAB 9: PROFILE */}
              {activeTab === "profile" && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <div className="bg-surface-color border border-border-color rounded-xl p-6">
                    <div className="pb-4 border-b border-border-color mb-5">
                      <h2 className="font-sans font-bold text-base text-primary-text-color">Operator Profile Settings</h2>
                      <p className="text-[11px] text-secondary-text-color mt-0.5">Customize your administrative metadata, contact name, and system session credentials.</p>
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
                      {/* Section 1: Name, Email etc */}
                      <div className="lg:col-span-2 space-y-6">
                        <form onSubmit={handleUpdateProfile} className="space-y-4">
                          <h3 className="font-mono text-[9px] font-bold text-accent-color uppercase tracking-widest border-b border-border-color/40 pb-1">01 // Identity Metadata</h3>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block font-mono text-[8px] font-bold uppercase tracking-wider text-secondary-text-color mb-1.5">Administrative Email</label>
                              <input 
                                type="text"
                                disabled
                                value={localStorage.getItem("devengine-admin-session") ? JSON.parse(localStorage.getItem("devengine-admin-session")!).email : ""} 
                                className="w-full bg-bg-color/50 border border-border-color/60 px-3 py-2 text-xs text-secondary-text-color cursor-not-allowed opacity-75 animate-none"
                                style={{ borderRadius: "var(--radius-button)" }}
                              />
                              <p className="text-[9px] text-secondary-text-color/60 mt-1">Unique login identity (locked).</p>
                            </div>

                            <div>
                              <label className="block font-mono text-[8px] font-bold uppercase tracking-wider text-secondary-text-color mb-1.5">Display Name</label>
                              <input 
                                type="text"
                                required
                                value={profileName}
                                onChange={(e) => setProfileName(e.target.value)}
                                placeholder="e.g. Alexander Pierce"
                                className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color focus:border-accent-color focus:outline-none"
                                style={{ borderRadius: "var(--radius-button)" }}
                              />
                              <p className="text-[9px] text-secondary-text-color/60 mt-1">Visible across internal reports & active pipelines.</p>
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
                          <h3 className="font-mono text-[9px] font-bold text-accent-color uppercase tracking-widest border-b border-border-color/40 pb-1">02 // Update Password</h3>
                          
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
                              {profileIsSaving ? "Securing..." : "Update Account Password"}
                            </button>
                          </div>
                        </form>
                      </div>

                      {/* Section 2: Info Card */}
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
                              ? "Your credentials and profiles are securely synchronized in real-time with the production Supabase PostgreSQL and Identity services." 
                              : "Operating in fast Client-only mode. All profile changes are stored instantly inside your browser's persistent LocalStorage cache."}
                          </p>
                        </div>

                        <div className="p-4 bg-surface-color border border-border-color rounded-lg space-y-2">
                          <h5 className="font-mono text-[8px] text-primary-text-color uppercase font-bold">Security Best Practices</h5>
                          <ul className="list-disc pl-4 text-[9px] text-secondary-text-color space-y-1 font-light">
                            <li>Passwords must be at least 6 characters in length.</li>
                            <li>Include alphanumeric and special characters to bypass credential-stuffing vulnerability risk.</li>
                            <li>Avoid sharing credentials across multiple active sessions.</li>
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

      </div>

      {/* ==========================================
          MODALS DECK (COMPACT MODAL POPUPS)
          ========================================== */}

      {/* MODAL 1: ADD LEAD */}
      {showAddLeadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-background-color/80 backdrop-blur-sm" onClick={() => setShowAddLeadModal(false)} />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative bg-surface-color border border-border-color p-6 max-w-sm w-full z-10" style={{ borderRadius: "var(--radius-card)" }}>
            <h3 className="font-sans font-bold text-sm text-primary-text-color uppercase tracking-wider mb-4">Capture Lead Prospect</h3>
            <form onSubmit={handleAddLead} className="space-y-4">
              <input type="text" required placeholder="Full Name" value={leadForm.name} onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color focus:border-accent-color focus:outline-none" style={{ borderRadius: "var(--radius-button)" }} />
              <input type="email" required placeholder="Email Address" value={leadForm.email} onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color focus:border-accent-color focus:outline-none" style={{ borderRadius: "var(--radius-button)" }} />
              <input type="text" placeholder="Phone Number" value={leadForm.phone} onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color focus:border-accent-color focus:outline-none" style={{ borderRadius: "var(--radius-button)" }} />
              
              <select value={leadForm.projectType} onChange={(e) => setLeadForm({ ...leadForm, projectType: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color focus:border-accent-color focus:outline-none" style={{ borderRadius: "var(--radius-button)" }}>
                {services.map(s => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>

              <select value={leadForm.budget} onChange={(e) => setLeadForm({ ...leadForm, budget: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color focus:outline-none" style={{ borderRadius: "var(--radius-button)" }}>
                <option value="$10,000 – $25,000">$10,000 – $25,000</option>
                <option value="$25,000 – $50,000">$25,000 – $50,000</option>
                <option value="$50,000 – $100,000">$50,000 – $100,000</option>
                <option value="$100,000+">$100,000+</option>
              </select>

              <textarea placeholder="Message / Project Scope details" value={leadForm.message} onChange={(e) => setLeadForm({ ...leadForm, message: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color focus:outline-none h-20" style={{ borderRadius: "var(--radius-button)" }} />

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddLeadModal(false)} className="px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider font-bold border border-border-color text-secondary-text-color cursor-pointer rounded">Cancel</button>
                <button type="submit" className="px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider font-bold bg-accent-color text-background-color hover:bg-accent-hover-color cursor-pointer rounded">Enroll</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* MODAL 2: CONVERT LEAD TO CLIENT PROJECT */}
      {showConvertLeadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-background-color/80 backdrop-blur-sm" onClick={() => setShowConvertLeadModal(null)} />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative bg-surface-color border border-border-color p-6 max-w-sm w-full z-10" style={{ borderRadius: "var(--radius-card)" }}>
            <h3 className="font-sans font-bold text-sm text-primary-text-color uppercase tracking-wider mb-2">Qualify & Convert Lead</h3>
            <p className="text-[10px] text-secondary-text-color mb-4 leading-relaxed font-light">
              This action creates an active Client profile for <span className="font-semibold text-primary-text-color">{showConvertLeadModal.name}</span> and provisions a new project pipeline.
            </p>
            <form onSubmit={handleConvertLeadToProject} className="space-y-4">
              <div>
                <label className="block font-mono text-[8px] font-bold text-secondary-text-color uppercase mb-1">PROJECT NAME</label>
                <input type="text" required value={conversionForm.projectName} onChange={(e) => setConversionForm({ ...conversionForm, projectName: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color focus:outline-none" style={{ borderRadius: "var(--radius-button)" }} />
              </div>

              <div>
                <label className="block font-mono text-[8px] font-bold text-secondary-text-color uppercase mb-1">NEGOTIATED BUDGET</label>
                <input type="text" required value={conversionForm.budget} onChange={(e) => setConversionForm({ ...conversionForm, budget: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color focus:outline-none" style={{ borderRadius: "var(--radius-button)" }} />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-mono text-[8px] font-bold text-secondary-text-color uppercase mb-1">START DATE</label>
                  <input type="date" value={conversionForm.startDate} onChange={(e) => setConversionForm({ ...conversionForm, startDate: e.target.value })} className="w-full bg-bg-color border border-border-color px-2 py-1 text-xs text-primary-text-color" />
                </div>
                <div>
                  <label className="block font-mono text-[8px] font-bold text-secondary-text-color uppercase mb-1">DEADLINE</label>
                  <input type="date" value={conversionForm.deadline} onChange={(e) => setConversionForm({ ...conversionForm, deadline: e.target.value })} className="w-full bg-bg-color border border-border-color px-2 py-1 text-xs text-primary-text-color" />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[8px] font-bold text-secondary-text-color uppercase mb-1">ASSIGNED PROJECT MANAGER</label>
                <select value={conversionForm.assignedTeamMemberId} onChange={(e) => setConversionForm({ ...conversionForm, assignedTeamMemberId: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color">
                  <option value="">No PM assigned yet</option>
                  {teamMembers.map(tm => (
                    <option key={tm.id} value={tm.id}>{tm.name} ({tm.role})</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowConvertLeadModal(null)} className="px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider font-bold border border-border-color text-secondary-text-color cursor-pointer rounded">Cancel</button>
                <button type="submit" className="px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider font-bold bg-accent-color text-background-color hover:bg-accent-hover-color cursor-pointer rounded">Qualify & Initiate</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* MODAL 3: ADD PROJECT */}
      {showAddProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-background-color/80 backdrop-blur-sm" onClick={() => setShowAddProjectModal(false)} />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative bg-surface-color border border-border-color p-6 max-w-sm w-full z-10" style={{ borderRadius: "var(--radius-card)" }}>
            <h3 className="font-sans font-bold text-sm text-primary-text-color uppercase tracking-wider mb-4">Provision Project Workspace</h3>
            <form onSubmit={handleAddProject} className="space-y-4 max-h-[450px] overflow-y-auto pr-1">
              <input type="text" required placeholder="Project Name" value={projectForm.name} onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color" style={{ borderRadius: "var(--radius-button)" }} />
              
              <select value={projectForm.projectType} onChange={(e) => setProjectForm({ ...projectForm, projectType: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color">
                {services.map(s => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>

              <input type="text" required placeholder="Client Sponsor Name" value={projectForm.clientName} onChange={(e) => setProjectForm({ ...projectForm, clientName: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color" style={{ borderRadius: "var(--radius-button)" }} />
              <input type="email" required placeholder="Client Sponsor Email" value={projectForm.clientEmail} onChange={(e) => setProjectForm({ ...projectForm, clientEmail: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color" style={{ borderRadius: "var(--radius-button)" }} />
              
              <textarea placeholder="Detailed description..." value={projectForm.description} onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color h-16" style={{ borderRadius: "var(--radius-button)" }} />
              
              <input type="text" required placeholder="Budget (e.g. $25,000)" value={projectForm.budget} onChange={(e) => setProjectForm({ ...projectForm, budget: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color" style={{ borderRadius: "var(--radius-button)" }} />
              
              <div className="grid grid-cols-2 gap-2">
                <input type="date" required value={projectForm.startDate} onChange={(e) => setProjectForm({ ...projectForm, startDate: e.target.value })} className="w-full bg-bg-color border border-border-color px-2 py-1 text-xs text-primary-text-color" />
                <input type="date" required value={projectForm.deadline} onChange={(e) => setProjectForm({ ...projectForm, deadline: e.target.value })} className="w-full bg-bg-color border border-border-color px-2 py-1 text-xs text-primary-text-color" />
              </div>

              <select value={projectForm.assignedTeamMemberId} onChange={(e) => setProjectForm({ ...projectForm, assignedTeamMemberId: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color">
                <option value="">No Staff Assigned</option>
                {teamMembers.map(tm => (
                  <option key={tm.id} value={tm.id}>{tm.name} ({tm.role})</option>
                ))}
              </select>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddProjectModal(false)} className="px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider font-bold border border-border-color text-secondary-text-color cursor-pointer rounded">Cancel</button>
                <button type="submit" className="px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider font-bold bg-accent-color text-background-color hover:bg-accent-hover-color cursor-pointer rounded">Provision</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* MODAL 4: ADD CLIENT */}
      {showAddClientModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-background-color/80 backdrop-blur-sm" onClick={() => setShowAddClientModal(false)} />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative bg-surface-color border border-border-color p-6 max-w-sm w-full z-10" style={{ borderRadius: "var(--radius-card)" }}>
            <h3 className="font-sans font-bold text-sm text-primary-text-color uppercase tracking-wider mb-4">Register Client Sponsor</h3>
            <form onSubmit={handleAddClient} className="space-y-4">
              <input type="text" required placeholder="Sponsor Full Name" value={clientForm.name} onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color" style={{ borderRadius: "var(--radius-button)" }} />
              <input type="email" required placeholder="Email Address" value={clientForm.email} onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color" style={{ borderRadius: "var(--radius-button)" }} />
              <input type="text" placeholder="Phone Number" value={clientForm.phone} onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color" style={{ borderRadius: "var(--radius-button)" }} />
              <input type="text" placeholder="Company Name" value={clientForm.company} onChange={(e) => setClientForm({ ...clientForm, company: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color" style={{ borderRadius: "var(--radius-button)" }} />
              <textarea placeholder="Sponsor Notes & briefs..." value={clientForm.notes} onChange={(e) => setClientForm({ ...clientForm, notes: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color h-16" style={{ borderRadius: "var(--radius-button)" }} />

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddClientModal(false)} className="px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider font-bold border border-border-color text-secondary-text-color cursor-pointer rounded">Cancel</button>
                <button type="submit" className="px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider font-bold bg-accent-color text-background-color hover:bg-accent-hover-color cursor-pointer rounded">Enroll</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* MODAL 5: ADD TEAM MEMBER */}
      {showAddTeamModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-background-color/80 backdrop-blur-sm" onClick={() => setShowAddTeamModal(false)} />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative bg-surface-color border border-border-color p-6 max-w-sm w-full z-10" style={{ borderRadius: "var(--radius-card)" }}>
            <h3 className="font-sans font-bold text-sm text-primary-text-color uppercase tracking-wider mb-4">Enroll Agency Professional</h3>
            <form onSubmit={handleAddTeamMember} className="space-y-4">
              <input type="text" required placeholder="Staff Full Name" value={teamForm.name} onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color" style={{ borderRadius: "var(--radius-button)" }} />
              
              <select value={teamForm.role} onChange={(e) => setTeamForm({ ...teamForm, role: e.target.value as any })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color">
                {["Owner", "Admin", "Project Manager", "Developer", "Designer", "QA"].map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>

              <input type="email" required placeholder="Staff Email Address" value={teamForm.email} onChange={(e) => setTeamForm({ ...teamForm, email: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color" style={{ borderRadius: "var(--radius-button)" }} />
              <input type="text" placeholder="Phone Number" value={teamForm.phone} onChange={(e) => setTeamForm({ ...teamForm, phone: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color" style={{ borderRadius: "var(--radius-button)" }} />

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddTeamModal(false)} className="px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider font-bold border border-border-color text-secondary-text-color cursor-pointer rounded">Cancel</button>
                <button type="submit" className="px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider font-bold bg-accent-color text-background-color hover:bg-accent-hover-color cursor-pointer rounded">Enroll Staff</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* MODAL 6: ADD INVOICE */}
      {showAddInvoiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-background-color/80 backdrop-blur-sm" onClick={() => setShowAddInvoiceModal(false)} />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative bg-surface-color border border-border-color p-6 max-w-sm w-full z-10" style={{ borderRadius: "var(--radius-card)" }}>
            <h3 className="font-sans font-bold text-sm text-primary-text-color uppercase tracking-wider mb-4">Draft Financial Invoice</h3>
            <form onSubmit={handleAddInvoice} className="space-y-4">
              <div>
                <label className="block font-mono text-[8px] font-bold text-secondary-text-color uppercase mb-1">SELECT CLIENT</label>
                <select required value={invoiceForm.clientId} onChange={(e) => setInvoiceForm({ ...invoiceForm, clientId: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color">
                  <option value="">Choose client...</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.company})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-[8px] font-bold text-secondary-text-color uppercase mb-1">CONNECT PROJECT</label>
                <select required value={invoiceForm.projectId} onChange={(e) => setInvoiceForm({ ...invoiceForm, projectId: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color">
                  <option value="">Choose project workspace...</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-[8px] font-bold text-secondary-text-color uppercase mb-1">INVOICED AMOUNT ($)</label>
                <input type="number" required placeholder="5000" value={invoiceForm.amount || ""} onChange={(e) => setInvoiceForm({ ...invoiceForm, amount: Number(e.target.value) })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color" style={{ borderRadius: "var(--radius-button)" }} />
              </div>

              <div>
                <label className="block font-mono text-[8px] font-bold text-secondary-text-color uppercase mb-1">DUE DATE</label>
                <input type="date" required value={invoiceForm.dueDate} onChange={(e) => setInvoiceForm({ ...invoiceForm, dueDate: e.target.value })} className="w-full bg-bg-color border border-border-color px-2 py-1 text-xs text-primary-text-color" />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddInvoiceModal(false)} className="px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider font-bold border border-border-color text-secondary-text-color cursor-pointer rounded">Cancel</button>
                <button type="submit" className="px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider font-bold bg-accent-color text-background-color hover:bg-accent-hover-color cursor-pointer rounded">Issue Invoice</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* MODAL 7: ADD CONTRACT */}
      {showAddContractModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-background-color/80 backdrop-blur-sm" onClick={() => setShowAddContractModal(false)} />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative bg-surface-color border border-border-color p-6 max-w-sm w-full z-10" style={{ borderRadius: "var(--radius-card)" }}>
            <h3 className="font-sans font-bold text-sm text-primary-text-color uppercase tracking-wider mb-4">Draft Scope SOW Agreement</h3>
            <form onSubmit={handleAddContract} className="space-y-4">
              <input type="text" required placeholder="Contract Agreement Name" value={contractForm.name} onChange={(e) => setContractForm({ ...contractForm, name: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color" style={{ borderRadius: "var(--radius-button)" }} />

              <div>
                <label className="block font-mono text-[8px] font-bold text-secondary-text-color uppercase mb-1">CLIENT SPONSOR</label>
                <select required value={contractForm.clientId} onChange={(e) => setContractForm({ ...contractForm, clientId: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color">
                  <option value="">Choose client...</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.company})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-[8px] font-bold text-secondary-text-color uppercase mb-1">PROJECT TARGET</label>
                <select required value={contractForm.projectId} onChange={(e) => setContractForm({ ...contractForm, projectId: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color">
                  <option value="">Choose project...</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <input type="text" placeholder="File Attachment Name (e.g., spec_doc.pdf)" value={contractForm.fileName} onChange={(e) => setContractForm({ ...contractForm, fileName: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color" style={{ borderRadius: "var(--radius-button)" }} />

              <div>
                <label className="block font-mono text-[8px] font-bold text-secondary-text-color uppercase mb-1">EXPIRY DATE (Optional)</label>
                <input type="date" value={contractForm.expiryDate} onChange={(e) => setContractForm({ ...contractForm, expiryDate: e.target.value })} className="w-full bg-bg-color border border-border-color px-2 py-1 text-xs text-primary-text-color" />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddContractModal(false)} className="px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider font-bold border border-border-color text-secondary-text-color cursor-pointer rounded">Cancel</button>
                <button type="submit" className="px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider font-bold bg-accent-color text-background-color hover:bg-accent-hover-color cursor-pointer rounded">Compile Draft</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* MODAL 8: REGISTER FILE ASSET */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-background-color/80 backdrop-blur-sm" onClick={() => setShowUploadModal(false)} />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative bg-surface-color border border-border-color p-6 max-w-sm w-full z-10" style={{ borderRadius: "var(--radius-card)" }}>
            <h3 className="font-sans font-bold text-sm text-primary-text-color uppercase tracking-wider mb-4">Register Asset File</h3>
            <form onSubmit={handleFileUploadSimulate} className="space-y-4">
              <input type="text" required placeholder="File Name (e.g., logo_branding.png)" value={uploadingFileDetails.name} onChange={(e) => setUploadingFileDetails({ ...uploadingFileDetails, name: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color" style={{ borderRadius: "var(--radius-button)" }} />
              
              <div>
                <label className="block font-mono text-[8px] font-bold text-secondary-text-color uppercase mb-1">ATTACHMENT CATEGORY</label>
                <select value={uploadingFileDetails.attachedToType} onChange={(e) => setUploadingFileDetails({ ...uploadingFileDetails, attachedToType: e.target.value as any, attachedToId: "" })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color">
                  <option value="project">Project Workspace</option>
                  <option value="lead">Inquiry Lead</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-[8px] font-bold text-secondary-text-color uppercase mb-1">SELECT SPECIFIC RECORD</label>
                <select required value={uploadingFileDetails.attachedToId} onChange={(e) => setUploadingFileDetails({ ...uploadingFileDetails, attachedToId: e.target.value })} className="w-full bg-bg-color border border-border-color px-3 py-2 text-xs text-primary-text-color">
                  <option value="">Select Target...</option>
                  {uploadingFileDetails.attachedToType === "project" ? (
                    projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)
                  ) : (
                    leads.map(l => <option key={l.id} value={l.id}>{l.name} ({l.projectType})</option>)
                  )}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowUploadModal(false)} className="px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider font-bold border border-border-color text-secondary-text-color cursor-pointer rounded">Cancel</button>
                <button type="submit" className="px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider font-bold bg-accent-color text-background-color hover:bg-accent-hover-color cursor-pointer rounded">Upload Asset</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
}
