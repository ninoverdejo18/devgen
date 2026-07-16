import { 
  Lead, Client, Project, ProjectStatus, ProjectProgress, 
  ProjectStatusHistory, Task, TeamMember, Contract, Invoice, 
  Notification, FileRecord, CustomService, Profile, UserRole
} from "../types";
import { isSupabaseConfigured, supabase, signUpWithoutSession } from "./supabaseClient";

// ==========================================
// 1. RICH DEFAULT SEED DATA
// ==========================================

const SEED_SERVICES: CustomService[] = [
  { id: "s1", name: "Web Design", description: "UI/UX prototypes, design systems", created_at: new Date(Date.now() - 30 * 86400000).toISOString() },
  { id: "s2", name: "Website Development", description: "Marketing and business websites", created_at: new Date(Date.now() - 30 * 86400000).toISOString() },
  { id: "s3", name: "Web Application Development", description: "SaaS development and enterprise software", created_at: new Date(Date.now() - 30 * 86400000).toISOString() },
  { id: "s4", name: "Mobile App Development", description: "Native iOS & Android mobile applications", created_at: new Date(Date.now() - 30 * 86400000).toISOString() },
  { id: "s5", name: "UI/UX Design", description: "Figma wireframing and user experience research", created_at: new Date(Date.now() - 30 * 86400000).toISOString() },
  { id: "s6", name: "Graphic Design", description: "Corporate visual branding and presentation slides", created_at: new Date(Date.now() - 30 * 86400000).toISOString() },
  { id: "s7", name: "Virtual Assistant", description: "Operational automation and administrative support", created_at: new Date(Date.now() - 30 * 86400000).toISOString() },
  { id: "s8", name: "SEO", description: "Search Engine Optimization & ranking systems", created_at: new Date(Date.now() - 30 * 86400000).toISOString() },
  { id: "s9", name: "AI Automation", description: "Generative AI engines, chatbot pipelines & automation", created_at: new Date(Date.now() - 30 * 86400000).toISOString() }
];

const SEED_TEAM_MEMBERS: TeamMember[] = [
  { id: "tm_01", name: "Niño Verdejo", role: "Owner", email: "ninoverdejo@gmail.com", phone: "", status: "active", assignedProjects: ["proj_01"] },
  { id: "tm_02", name: "Marcus Thorne", role: "Project Manager", email: "marcus@devgen.agency", phone: "+1 (555) 101-2031", status: "active", assignedProjects: ["proj_01", "proj_02"] },
  { id: "tm_03", name: "Kaitlyn Ross", role: "Member", email: "kaitlyn@devgen.agency", phone: "+1 (555) 101-2032", status: "active", assignedProjects: ["proj_02"] },
  { id: "tm_04", name: "Elena Rostova", role: "Member", email: "elena@devgen.agency", phone: "+1 (555) 101-2033", status: "active", assignedProjects: ["proj_03"] },
  { id: "tm_05", name: "David Chen", role: "Member", email: "david@devgen.agency", phone: "+1 (555) 101-2034", status: "active", assignedProjects: ["proj_02", "proj_03"] }
];

const SEED_CLIENTS: Client[] = [
  { id: "cl_01", name: "Sarah Jenkins", email: "sarah@finlysaas.com", phone: "+1 (555) 441-2090", company: "Finly SaaS Inc", notes: "SaaS company focused on automatic accounts reconciliation.", created_at: new Date(Date.now() - 25 * 86400000).toISOString() },
  { id: "cl_02", name: "Marcus Chen", email: "marcus@neuralcloud.io", phone: "+1 (555) 912-4422", company: "NeuralCloud AI", notes: "Cutting edge AI orchestration framework providers.", created_at: new Date(Date.now() - 20 * 86400000).toISOString() },
  { id: "cl_03", name: "Amanda Cole", email: "amanda@healthpulse.org", phone: "+1 (555) 111-9988", company: "HealthPulse Org", notes: "Healthcare logistics with massive client roster.", created_at: new Date(Date.now() - 15 * 86400000).toISOString() }
];

const SEED_LEADS: Lead[] = [
  {
    id: "lead_01",
    name: "Sarah Jenkins",
    email: "sarah@finlysaas.com",
    phone: "+1 (555) 441-2090",
    projectType: "Web Application Development",
    budget: "$25,000 – $50,000",
    message: "We need an elegant billing workspace integrated with Stripe billing and multi-tenant telemetry dashboards.",
    timestamp: new Date(Date.now() - 5 * 86400000).toISOString(),
    status: "Converted",
    notes: "Converted successfully into Finly SaaS billing engine project.",
    queuePriority: "A1_HIGH_SPEED",
    checksum: "sha256_df78b8a923fc7b1"
  },
  {
    id: "lead_02",
    name: "Marcus Chen",
    email: "marcus@neuralcloud.io",
    phone: "+1 (555) 912-4422",
    projectType: "AI Automation",
    budget: "$100,000+",
    message: "We are scoping a fully redundant autonomous agent pipeline that schedules microservices based on customer cues.",
    timestamp: new Date(Date.now() - 3 * 86400000).toISOString(),
    status: "Proposal Sent",
    notes: "Sent high fidelity PDF catalog and roadmap specification sheets. Awaiting team feedback.",
    queuePriority: "A1_HIGH_SPEED",
    checksum: "sha256_e81c10f3b499e12"
  },
  {
    id: "lead_03",
    name: "Amanda Cole",
    email: "amanda@healthpulse.org",
    phone: "+1 (555) 111-9988",
    projectType: "Mobile App Development",
    budget: "$50,000 – $100,000",
    message: "Scoping a responsive patient monitoring app compliant with HIPAA. Encryption on all chat channels.",
    timestamp: new Date(Date.now() - 2 * 86400000).toISOString(),
    status: "New",
    notes: "Assigned high queue rating. Setting up kickoff zoom session with PM.",
    queuePriority: "A1_HIGH_SPEED",
    checksum: "sha256_319ff8a382dc7e8"
  },
  {
    id: "lead_04",
    name: "Thomas Hardy",
    email: "t.hardy@retrobrand.com",
    phone: "+1 (555) 888-1212",
    projectType: "Web Design",
    budget: "$10,000 – $25,000",
    message: "Looking for an agency that can redesign our ecommerce interface with vintage typography styling.",
    timestamp: new Date(Date.now() - 10 * 86400000).toISOString(),
    status: "Contacted",
    notes: "Sent initial response, waiting for client's design criteria.",
    queuePriority: "B2_STANDARD",
    checksum: "sha256_b32e88a09f8d7b3"
  }
];

const SEED_PROJECTS: Project[] = [
  {
    id: "proj_01",
    name: "Finly SaaS Billing Hub",
    projectType: "Web Application Development",
    clientName: "Sarah Jenkins",
    clientEmail: "sarah@finlysaas.com",
    clientPhone: "+1 (555) 441-2090",
    serviceType: "Web Application Development",
    description: "Multi-tenant subscription management pipeline, analytics graphs, Stripe API, and invoice builders.",
    budget: "$45,000",
    startDate: "2026-06-10",
    deadline: "2026-08-30",
    assignedTeamMemberId: "tm_02",
    priority: "High",
    status: "Development",
    progress: 50,
    notes: "Core auth logic completed. Team is actively rigging the Stripe Webhook handlers.",
    attachments: ["finly_spec_v1.pdf", "branding_palette.png"],
    createdDate: new Date(Date.now() - 20 * 86400000).toISOString(),
    lastUpdated: new Date().toISOString()
  },
  {
    id: "proj_02",
    name: "NeuralCloud Agent Scheduler",
    projectType: "AI Automation",
    clientName: "Marcus Chen",
    clientEmail: "marcus@neuralcloud.io",
    clientPhone: "+1 (555) 912-4422",
    serviceType: "AI Automation",
    description: "Intelligent container orchestration leveraging Generative AI decision weights. Highly scalable engine.",
    budget: "$120,000",
    startDate: "2026-07-01",
    deadline: "2026-11-15",
    assignedTeamMemberId: "tm_03",
    priority: "Urgent",
    status: "Planning",
    progress: 25,
    notes: "Finalizing cloud budget parameters. Security audits planned for next week.",
    attachments: ["architecture_diagram.pdf"],
    createdDate: new Date(Date.now() - 10 * 86400000).toISOString(),
    lastUpdated: new Date().toISOString()
  },
  {
    id: "proj_03",
    name: "HealthPulse Branding Suite",
    projectType: "UI/UX Design",
    clientName: "Amanda Cole",
    clientEmail: "amanda@healthpulse.org",
    clientPhone: "+1 (555) 111-9988",
    serviceType: "UI/UX Design",
    description: "Typography system, brand guidelines, and high-fidelity Figma dashboards.",
    budget: "$15,000",
    startDate: "2026-07-05",
    deadline: "2026-08-10",
    assignedTeamMemberId: "tm_04",
    priority: "Medium",
    status: "Design",
    progress: 75,
    notes: "Desktop layouts completed. Interactive mobile layouts in feedback cycle.",
    attachments: ["healthpulse_palette.png"],
    createdDate: new Date(Date.now() - 5 * 86400000).toISOString(),
    lastUpdated: new Date().toISOString()
  }
];

const SEED_PROJECT_HISTORY: ProjectStatusHistory[] = [
  { id: "h1", projectId: "proj_01", oldStatus: "Inquiry", newStatus: "Planning", changedBy: "Niño Verdejo", changedAt: new Date(Date.now() - 19 * 86400000).toISOString(), comment: "Lead converted. Scoping completed." },
  { id: "h2", projectId: "proj_01", oldStatus: "Planning", newStatus: "Design", changedBy: "Marcus Thorne", changedAt: new Date(Date.now() - 14 * 86400000).toISOString(), comment: "Wireframes approved. Designing interface tokens." },
  { id: "h3", projectId: "proj_01", oldStatus: "Design", newStatus: "Development", changedBy: "Marcus Thorne", changedAt: new Date(Date.now() - 7 * 86400000).toISOString(), comment: "Interface templates compiled. Codebase initialized." },
  { id: "h4", projectId: "proj_02", oldStatus: "Inquiry", newStatus: "Planning", changedBy: "Niño Verdejo", changedAt: new Date(Date.now() - 9 * 86400000).toISOString(), comment: "Pre-sale agreement executed." }
];

const SEED_TASKS: Task[] = [
  { id: "t1", projectId: "proj_01", name: "Integrate Stripe billing webhooks", description: "Set up security signing secret and route verification on backend handlers.", assignedToId: "tm_03", dueDate: "2026-08-01", status: "In Progress", priority: "High", created_at: new Date(Date.now() - 5 * 86400000).toISOString() },
  { id: "t2", projectId: "proj_01", name: "Create analytical charts", description: "Draft responsive recharts elements matching the Neoslate styling variables.", assignedToId: "tm_03", dueDate: "2026-08-05", status: "To Do", priority: "Medium", created_at: new Date(Date.now() - 5 * 86400000).toISOString() },
  { id: "t3", projectId: "proj_01", name: "Figma design conversion", description: "Implement precise layout and micro-animations matching Figma templates.", assignedToId: "tm_04", dueDate: "2026-07-20", status: "Completed", priority: "High", created_at: new Date(Date.now() - 10 * 86400000).toISOString() },
  { id: "t4", projectId: "proj_02", name: "Draft cloud resource requirements", description: "Outline cost projections for Multi-region serverless cluster configurations.", assignedToId: "tm_02", dueDate: "2026-07-25", status: "In Progress", priority: "Medium", created_at: new Date(Date.now() - 2 * 86400000).toISOString() },
  { id: "t5", projectId: "proj_03", name: "Mobile layout optimization", description: "Adjust responsive frames on mobile for clinic registration panel.", assignedToId: "tm_04", dueDate: "2026-07-28", status: "In Review", priority: "High", created_at: new Date(Date.now() - 4 * 86400000).toISOString() }
];

const SEED_CONTRACTS: Contract[] = [
  { id: "con_01", name: "Finly Master Services Agreement", clientId: "cl_01", projectId: "proj_01", status: "Signed", fileName: "finly_msa_signed.pdf", signedDate: "2026-06-08T10:00:00.000Z", expiryDate: "2027-06-08T10:00:00.000Z", created_at: new Date(Date.now() - 25 * 86400000).toISOString() },
  { id: "con_02", name: "NeuralCloud AI SOW 01", clientId: "cl_02", projectId: "proj_02", status: "Signed", fileName: "neural_sow_01.pdf", signedDate: "2026-06-29T14:30:00.000Z", expiryDate: "2026-12-30T23:59:59.000Z", created_at: new Date(Date.now() - 12 * 86400000).toISOString() },
  { id: "con_03", name: "HealthPulse Branding Letter", clientId: "cl_03", projectId: "proj_03", status: "Draft", fileName: "hp_branding_draft.pdf", created_at: new Date(Date.now() - 5 * 86400000).toISOString() }
];

const SEED_INVOICES: Invoice[] = [
  { id: "INV-2026-001", clientId: "cl_01", projectId: "proj_01", amount: 15000, dueDate: "2026-06-15", status: "Paid", paidDate: "2026-06-12", created_at: new Date(Date.now() - 25 * 86400000).toISOString() },
  { id: "INV-2026-002", clientId: "cl_01", projectId: "proj_01", amount: 15000, dueDate: "2026-07-15", status: "Pending", created_at: new Date(Date.now() - 10 * 86400000).toISOString() },
  { id: "INV-2026-003", clientId: "cl_02", projectId: "proj_02", amount: 40000, dueDate: "2026-07-10", status: "Paid", paidDate: "2026-07-09", created_at: new Date(Date.now() - 15 * 86400000).toISOString() },
  { id: "INV-2026-004", clientId: "cl_03", projectId: "proj_03", amount: 7500, dueDate: "2026-07-20", status: "Overdue", created_at: new Date(Date.now() - 14 * 86400000).toISOString() }
];

const SEED_NOTIFICATIONS: Notification[] = [
  { id: "n_01", title: "New Lead Created", message: "Amanda Cole submitted a new inquiry for Mobile App Development.", type: "success", read: false, created_at: new Date(Date.now() - 2 * 3600000).toISOString() },
  { id: "n_02", title: "Milestone Deadline Approaching", message: "NeuralCloud Agent Scheduler draft review deadline is tomorrow.", type: "warning", read: false, created_at: new Date(Date.now() - 4 * 3600000).toISOString() },
  { id: "n_03", title: "Invoice Paid", message: "NeuralCloud paid Invoice INV-2026-003 ($40,000).", type: "success", read: true, created_at: new Date(Date.now() - 24 * 3600000).toISOString() },
  { id: "n_04", title: "Invoice Overdue", message: "Invoice INV-2026-004 ($7,500) for HealthPulse is overdue.", type: "error", read: false, created_at: new Date(Date.now() - 48 * 3600000).toISOString() }
];

const SEED_FILES: FileRecord[] = [
  { id: "f_01", name: "finly_spec_v1.pdf", size: 2450000, type: "application/pdf", url: "https://example.com/files/finly_spec_v1.pdf", attachedToType: "project", attachedToId: "proj_01", uploadedBy: "Marcus Thorne", created_at: new Date(Date.now() - 18 * 86400000).toISOString() },
  { id: "f_02", name: "hp_branding_draft.pdf", size: 1200000, type: "application/pdf", url: "https://example.com/files/hp_branding_draft.pdf", attachedToType: "contract", attachedToId: "con_03", uploadedBy: "Elena Rostova", created_at: new Date(Date.now() - 5 * 86400000).toISOString() }
];


// ==========================================
// 2. STATE MANAGER INITIALIZER
// ==========================================

const initStorage = () => {
  const keys = {
    services: SEED_SERVICES,
    team_members: SEED_TEAM_MEMBERS,
    clients: SEED_CLIENTS,
    leads: SEED_LEADS,
    projects: SEED_PROJECTS,
    project_status_history: SEED_PROJECT_HISTORY,
    tasks: SEED_TASKS,
    contracts: SEED_CONTRACTS,
    invoices: SEED_INVOICES,
    notifications: SEED_NOTIFICATIONS,
    files: SEED_FILES
  };

  Object.entries(keys).forEach(([key, val]) => {
    const storageKey = `devengine-${key}`;
    if (!localStorage.getItem(storageKey)) {
      localStorage.setItem(storageKey, JSON.stringify(val));
    } else if (key === "team_members") {
      try {
        const stored = JSON.parse(localStorage.getItem(storageKey) || "[]") as TeamMember[];
        let migrated = false;
        const updated = stored.map(tm => {
          if (tm.id === "tm_01" || tm.email?.toLowerCase() === "alex@devgen.agency" || tm.name === "Alex Mercer") {
            migrated = true;
            return {
              ...tm,
              name: "Niño Verdejo",
              email: "ninoverdejo@gmail.com",
              phone: ""
            };
          }
          return tm;
        });
        if (migrated) {
          localStorage.setItem(storageKey, JSON.stringify(updated));
        }
      } catch (e) {
        console.error("Migration error in localStorage team_members:", e);
      }
    }
  });
};

initStorage();

// Helper to load/save JSON fields
function getLocalItem<T>(key: string): T[] {
  const data = localStorage.getItem(`devengine-${key}`);
  try {
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

function setLocalItem<T>(key: string, val: T[]): void {
  localStorage.setItem(`devengine-${key}`, JSON.stringify(val));
}

// ==========================================
// 3. EXPORTED DB ACTIONS (Unified Fallback Pattern)
// ==========================================

export const db = {
  // --- LEADS ---
  getLeads: (): Lead[] => getLocalItem<Lead>("leads"),
  addLead: (leadData: Omit<Lead, "id" | "timestamp" | "status" | "queuePriority" | "checksum">): Lead => {
    const list = getLocalItem<Lead>("leads");
    const isBigBudget = leadData.budget?.includes("$100,000") || leadData.budget?.includes("$50,000");
    const newLead: Lead = {
      ...leadData,
      id: `lead_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      status: "New",
      queuePriority: isBigBudget ? "A1_HIGH_SPEED" : "B2_STANDARD",
      checksum: `sha256_${Math.random().toString(16).substr(2, 12)}`
    };
    list.unshift(newLead);
    setLocalItem("leads", list);
    
    // Auto-Notification
    db.addNotification({
      title: "New Lead Created",
      message: `${newLead.name} submitted an inquiry for ${newLead.projectType || "services"}.`,
      type: "success"
    });

    // Sync with Live Supabase if configured
    if (isSupabaseConfigured && supabase) {
      const ptLower = (leadData.projectType || "").toLowerCase();
      let requestedService = "Website Development";
      if (ptLower.includes("ui") || ptLower.includes("ux")) {
        requestedService = "UI/UX Design";
      } else if (ptLower.includes("graphic")) {
        requestedService = "Graphic Design";
      } else if (ptLower.includes("design")) {
        requestedService = "Web Design";
      } else if (ptLower.includes("application") || ptLower.includes("platform") || ptLower.includes("desktop") || ptLower.includes("custom")) {
        requestedService = "Web Application Development";
      } else if (ptLower.includes("mobile") || ptLower.includes("ios") || ptLower.includes("android")) {
        requestedService = "Mobile App Development";
      } else if (ptLower.includes("seo")) {
        requestedService = "SEO";
      } else if (ptLower.includes("ai") || ptLower.includes("automation") || ptLower.includes("cloud") || ptLower.includes("api")) {
        requestedService = "AI Automation";
      } else if (ptLower.includes("virtual") || ptLower.includes("assistant")) {
        requestedService = "Virtual Assistant";
      }

      const budgetStr = leadData.budget ? ` [Budget: ${leadData.budget}]` : "";
      const messageBody = leadData.message ? `${leadData.message}${budgetStr}` : `Inquiry for ${leadData.projectType || "Services"}.${budgetStr}`;

      supabase.from("leads").insert({
        name: leadData.name,
        email: leadData.email,
        phone: leadData.phone || null,
        requested_service: requestedService,
        message: messageBody,
        status: "New",
        notes: leadData.notes || null,
        queue_priority: isBigBudget ? "A1_HIGH_SPEED" : "B2_STANDARD",
        checksum: newLead.checksum
      }).then(({ error }) => {
        if (error) {
          console.error("Supabase live lead insertion failed:", error.message);
        } else {
          console.log("Supabase live lead insertion succeeded!");
        }
      });
    }

    return newLead;
  },
  updateLead: (id: string, updates: Partial<Lead>): Lead[] => {
    const list = getLocalItem<Lead>("leads");
    const updated = list.map(l => l.id === id ? { ...l, ...updates } : l);
    setLocalItem("leads", updated);
    return updated;
  },
  deleteLead: (id: string): Lead[] => {
    const list = getLocalItem<Lead>("leads");
    const filtered = list.filter(l => l.id !== id);
    setLocalItem("leads", filtered);
    return filtered;
  },

  // --- CLIENTS ---
  getClients: (): Client[] => getLocalItem<Client>("clients"),
  addClient: (clientData: Omit<Client, "id" | "created_at">): Client => {
    const list = getLocalItem<Client>("clients");
    const newClient: Client = {
      ...clientData,
      id: `cl_${Math.random().toString(36).substr(2, 9)}`,
      created_at: new Date().toISOString()
    };
    list.unshift(newClient);
    setLocalItem("clients", list);
    
    db.addNotification({
      title: "New Client Enrolled",
      message: `${newClient.name} is now registered under company ${newClient.company || "N/A"}.`,
      type: "info"
    });

    return newClient;
  },
  updateClient: (id: string, updates: Partial<Client>): Client[] => {
    const list = getLocalItem<Client>("clients");
    const updated = list.map(c => c.id === id ? { ...c, ...updates } : c);
    setLocalItem("clients", updated);
    return updated;
  },
  deleteClient: (id: string): Client[] => {
    const list = getLocalItem<Client>("clients");
    const filtered = list.filter(c => c.id !== id);
    setLocalItem("clients", filtered);
    return filtered;
  },

  // --- PROJECTS ---
  getProjects: (): Project[] => getLocalItem<Project>("projects"),
  addProject: (projData: Omit<Project, "id" | "createdDate" | "lastUpdated">): Project => {
    const list = getLocalItem<Project>("projects");
    const newProject: Project = {
      ...projData,
      id: `proj_${Math.random().toString(36).substr(2, 9)}`,
      createdDate: new Date().toISOString(),
      lastUpdated: new Date().toISOString()
    };
    list.unshift(newProject);
    setLocalItem("projects", list);

    // Initial Status History Log
    db.addProjectStatusHistory({
      projectId: newProject.id,
      oldStatus: "Inquiry",
      newStatus: newProject.status,
      changedBy: "System Operator",
      comment: "Project record initialized."
    });

    db.addNotification({
      title: "Project Initialized",
      message: `Project "${newProject.name}" has been mapped into status: ${newProject.status}.`,
      type: "info"
    });

    return newProject;
  },
  updateProject: (id: string, updates: Partial<Project>, actorName = "System Operator"): Project[] => {
    const list = getLocalItem<Project>("projects");
    const oldProject = list.find(p => p.id === id);
    if (!oldProject) return list;

    const newStatus = updates.status || oldProject.status;
    const oldStatus = oldProject.status;

    const updated = list.map(p => {
      if (p.id === id) {
        return {
          ...p,
          ...updates,
          lastUpdated: new Date().toISOString()
        };
      }
      return p;
    });

    setLocalItem("projects", updated);

    // Log Workflow Transition
    if (oldStatus !== newStatus) {
      db.addProjectStatusHistory({
        projectId: id,
        oldStatus,
        newStatus,
        changedBy: actorName,
        comment: updates.notes ? `Admin notes: ${updates.notes}` : "Manual status workflow adjustment."
      });

      db.addNotification({
        title: "Project Status Changed",
        message: `"${oldProject.name}" transitioned from ${oldStatus} to ${newStatus}.`,
        type: "warning"
      });

      if (newStatus === "Completed") {
        db.addNotification({
          title: "Project Completed",
          message: `Congratulations! "${oldProject.name}" has been marked Completed successfully.`,
          type: "success"
        });
      }
    }

    return updated;
  },
  deleteProject: (id: string): Project[] => {
    const list = getLocalItem<Project>("projects");
    const filtered = list.filter(p => p.id !== id);
    setLocalItem("projects", filtered);
    return filtered;
  },

  // --- PROJECT STATUS HISTORY ---
  getProjectHistory: (projectId: string): ProjectStatusHistory[] => {
    const list = getLocalItem<ProjectStatusHistory>("project_status_history");
    return list.filter(h => h.projectId === projectId).sort((a,b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime());
  },
  addProjectStatusHistory: (histData: Omit<ProjectStatusHistory, "id" | "changedAt">): ProjectStatusHistory => {
    const list = getLocalItem<ProjectStatusHistory>("project_status_history");
    const newHist: ProjectStatusHistory = {
      ...histData,
      id: `h_${Math.random().toString(36).substr(2, 9)}`,
      changedAt: new Date().toISOString()
    };
    list.unshift(newHist);
    setLocalItem("project_status_history", list);
    return newHist;
  },

  // --- TASKS ---
  getTasks: (): Task[] => getLocalItem<Task>("tasks"),
  getTasksForProject: (projectId: string): Task[] => {
    return db.getTasks().filter(t => t.projectId === projectId);
  },
  addTask: (taskData: Omit<Task, "id" | "created_at">): Task => {
    const list = getLocalItem<Task>("tasks");
    const newTask: Task = {
      ...taskData,
      id: `t_${Math.random().toString(36).substr(2, 9)}`,
      created_at: new Date().toISOString()
    };
    list.push(newTask);
    setLocalItem("tasks", list);
    return newTask;
  },
  updateTask: (id: string, updates: Partial<Task>): Task[] => {
    const list = getLocalItem<Task>("tasks");
    const updated = list.map(t => t.id === id ? { ...t, ...updates } : t);
    setLocalItem("tasks", updated);
    return updated;
  },
  deleteTask: (id: string): Task[] => {
    const list = getLocalItem<Task>("tasks");
    const filtered = list.filter(t => t.id !== id);
    setLocalItem("tasks", filtered);
    return filtered;
  },

  // --- TEAM MEMBERS ---
  getTeamMembers: (): TeamMember[] => getLocalItem<TeamMember>("team_members"),
  addTeamMember: (memberData: Omit<TeamMember, "id">): TeamMember => {
    const list = getLocalItem<TeamMember>("team_members");
    const newMember: TeamMember = {
      ...memberData,
      id: `tm_${Math.random().toString(36).substr(2, 9)}`
    };
    list.push(newMember);
    setLocalItem("team_members", list);

    // Sync & register automatically in Supabase if configured
    if (isSupabaseConfigured && supabase) {
      signUpWithoutSession(
        memberData.email,
        memberData.role,
        memberData.name,
        memberData.phone
      ).then(async ({ data, error, tempPassword }) => {
        if (error) {
          console.error("Supabase auto-signup failed for enrolled member:", error.message);
          db.addNotification({
            title: "Supabase Registration Failed",
            message: `Could not sign up ${memberData.name} on Supabase: ${error.message}`,
            type: "error"
          });
          return;
        }

        if (data?.user) {
          const userId = data.user.id;
          
          // Insert into public.profiles with robust fallback for different schemas
          const newProfile: any = {
            id: userId,
            email: memberData.email,
            name: memberData.name,
            role: memberData.role,
            phone: memberData.phone || null,
            status: "active"
          };

          const { error: profileErr } = await supabase.from("profiles").upsert(newProfile);
          
          if (profileErr) {
            console.warn("Standard profiles upsert failed, attempting schema-fallback:", profileErr.message);
            // Schema-fallback: Try full_name column & lowercased role if table columns differ
            const fallbackRole = memberData.role.toLowerCase();
            const fallbackProfile: any = {
              id: userId,
              full_name: memberData.name,
              role: memberData.role
            };
            
            try {
              const { error: fbErr } = await supabase.from("profiles").upsert(fallbackProfile);
              if (fbErr) {
                // Try lowercased role
                fallbackProfile.role = fallbackRole;
                const { error: fbErr2 } = await supabase.from("profiles").upsert(fallbackProfile);
                if (fbErr2) {
                  console.error("All profiles table insertion fallbacks failed:", fbErr2.message);
                }
              }
            } catch (e) {
              console.error("All profiles table insertion fallbacks threw:", e);
            }
          }

          // Insert into public.team_members
          const { error: teamErr } = await supabase.from("team_members").insert({
            profile_id: userId,
            name: memberData.name,
            role: memberData.role,
            email: memberData.email,
            phone: memberData.phone || null,
            status: "active"
          });

          if (teamErr) {
            console.error("Supabase team_members table insert failed:", teamErr.message);
          } else {
            console.log("Supabase team_members insert succeeded!");
          }

          // Notify the admin about the temporary password
          db.addNotification({
            title: "Staff Enrolled & Registered",
            message: `${memberData.name} (${memberData.role}) enrolled successfully! Temp Password: ${tempPassword}`,
            type: "success"
          });
        }
      }).catch(err => {
        console.error("Supabase auto-signup unexpected exception:", err);
        db.addNotification({
          title: "Supabase Sync Exception",
          message: `Unexpected error enrolling ${memberData.name}: ${err?.message || err}`,
          type: "error"
        });
      });
    }

    return newMember;
  },
  updateTeamMember: (id: string, updates: Partial<TeamMember>): TeamMember[] => {
    const list = getLocalItem<TeamMember>("team_members");
    const updated = list.map(t => t.id === id ? { ...t, ...updates } : t);
    setLocalItem("team_members", updated);
    return updated;
  },
  deleteTeamMember: (id: string): TeamMember[] => {
    const list = getLocalItem<TeamMember>("team_members");
    const filtered = list.filter(t => t.id !== id);
    setLocalItem("team_members", filtered);
    return filtered;
  },

  // --- CONTRACTS ---
  getContracts: (): Contract[] => getLocalItem<Contract>("contracts"),
  addContract: (contractData: Omit<Contract, "id" | "created_at">): Contract => {
    const list = getLocalItem<Contract>("contracts");
    const newContract: Contract = {
      ...contractData,
      id: `con_${Math.random().toString(36).substr(2, 9)}`,
      created_at: new Date().toISOString()
    };
    list.unshift(newContract);
    setLocalItem("contracts", list);
    return newContract;
  },
  updateContract: (id: string, updates: Partial<Contract>): Contract[] => {
    const list = getLocalItem<Contract>("contracts");
    const updated = list.map(c => c.id === id ? { ...c, ...updates } : c);
    setLocalItem("contracts", updated);
    return updated;
  },
  deleteContract: (id: string): Contract[] => {
    const list = getLocalItem<Contract>("contracts");
    const filtered = list.filter(c => c.id !== id);
    setLocalItem("contracts", filtered);
    return filtered;
  },

  // --- INVOICES ---
  getInvoices: (): Invoice[] => getLocalItem<Invoice>("invoices"),
  addInvoice: (invoiceData: Omit<Invoice, "id" | "created_at">): Invoice => {
    const list = getLocalItem<Invoice>("invoices");
    const lastNum = list.length + 1;
    const newInvoice: Invoice = {
      ...invoiceData,
      id: `INV-2026-${String(lastNum).padStart(3, "0")}`,
      created_at: new Date().toISOString()
    };
    list.unshift(newInvoice);
    setLocalItem("invoices", list);
    return newInvoice;
  },
  updateInvoice: (id: string, updates: Partial<Invoice>): Invoice[] => {
    const list = getLocalItem<Invoice>("invoices");
    const updated = list.map(i => i.id === id ? { ...i, ...updates } : i);
    setLocalItem("invoices", updated);
    return updated;
  },
  deleteInvoice: (id: string): Invoice[] => {
    const list = getLocalItem<Invoice>("invoices");
    const filtered = list.filter(i => i.id !== id);
    setLocalItem("invoices", filtered);
    return filtered;
  },

  // --- NOTIFICATIONS ---
  getNotifications: (): Notification[] => getLocalItem<Notification>("notifications"),
  addNotification: (noti: Omit<Notification, "id" | "read" | "created_at">): Notification => {
    const list = getLocalItem<Notification>("notifications");
    const newNoti: Notification = {
      ...noti,
      id: `n_${Math.random().toString(36).substr(2, 9)}`,
      read: false,
      created_at: new Date().toISOString()
    };
    list.unshift(newNoti);
    setLocalItem("notifications", list);
    
    // Limit to 20 notifications in list
    if (list.length > 25) {
      setLocalItem("notifications", list.slice(0, 25));
    }
    return newNoti;
  },
  markNotificationRead: (id: string): Notification[] => {
    const list = getLocalItem<Notification>("notifications");
    const updated = list.map(n => n.id === id ? { ...n, read: true } : n);
    setLocalItem("notifications", updated);
    return updated;
  },
  clearNotifications: (): void => {
    setLocalItem("notifications", []);
  },

  // --- FILES ---
  getFiles: (): FileRecord[] => getLocalItem<FileRecord>("files"),
  addFileRecord: (fileData: Omit<FileRecord, "id" | "created_at" | "url"> & { fileContent?: string }): FileRecord => {
    const list = getLocalItem<FileRecord>("files");
    const newFile: FileRecord = {
      ...fileData,
      id: `f_${Math.random().toString(36).substr(2, 9)}`,
      url: fileData.fileContent || `https://example.com/files/${encodeURIComponent(fileData.name)}`,
      created_at: new Date().toISOString()
    };
    list.unshift(newFile);
    setLocalItem("files", list);

    db.addNotification({
      title: "New File Attachment",
      message: `File "${newFile.name}" was attached to ${newFile.attachedToType} ID: ${newFile.attachedToId}.`,
      type: "info"
    });

    return newFile;
  },
  deleteFileRecord: (id: string): FileRecord[] => {
    const list = getLocalItem<FileRecord>("files");
    const filtered = list.filter(f => f.id !== id);
    setLocalItem("files", filtered);
    return filtered;
  },

  // --- CUSTOM SERVICES ---
  getServices: (): CustomService[] => getLocalItem<CustomService>("services"),
  addCustomService: (name: string, description?: string): CustomService[] => {
    const list = getLocalItem<CustomService>("services");
    const exists = list.some(s => s.name.toLowerCase() === name.toLowerCase());
    if (exists) return list;

    const newService: CustomService = {
      id: `s_${Math.random().toString(36).substr(2, 9)}`,
      name,
      description,
      created_at: new Date().toISOString()
    };
    list.push(newService);
    setLocalItem("services", list);
    return list;
  }
};
