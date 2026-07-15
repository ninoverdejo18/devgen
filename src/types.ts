export type UserRole = 'Owner' | 'Admin' | 'Project Manager' | 'Developer' | 'Designer' | 'QA' | 'Client';

export interface Profile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  avatar_url?: string;
  status: 'active' | 'inactive';
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  notes?: string;
  created_at: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  projectType: string; // Service Type
  budget: string;
  message?: string;
  timestamp: string; // Date Submitted
  status: 'New' | 'Contacted' | 'Qualified' | 'Proposal Sent' | 'Converted' | 'Lost';
  notes?: string;
  queuePriority?: string;
  checksum?: string;
}

export type ProjectStatus = 
  | 'Inquiry'
  | 'Quotation Sent'
  | 'Waiting for Approval'
  | 'Approved'
  | 'Planning'
  | 'Design'
  | 'Development'
  | 'Testing'
  | 'Client Review'
  | 'Revision'
  | 'Completed'
  | 'On Hold'
  | 'Cancelled';

export type ProjectProgress = 0 | 25 | 50 | 75 | 100;

export interface Project {
  id: string;
  name: string;
  projectType: string; // same as Service Type
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  serviceType: string;
  description: string;
  budget: string;
  startDate: string;
  deadline: string;
  assignedTeamMemberId?: string; // Team Member ID
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: ProjectStatus;
  progress: ProjectProgress;
  notes?: string;
  attachments?: string[]; // list of file names/urls
  createdDate: string;
  lastUpdated: string;
}

export interface ProjectStatusHistory {
  id: string;
  projectId: string;
  oldStatus: ProjectStatus;
  newStatus: ProjectStatus;
  changedBy: string;
  changedAt: string;
  comment?: string;
}

export interface Task {
  id: string;
  projectId: string;
  name: string;
  description?: string;
  assignedToId?: string;
  dueDate: string;
  status: 'To Do' | 'In Progress' | 'In Review' | 'Completed';
  priority: 'Low' | 'Medium' | 'High';
  created_at: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: 'Owner' | 'Admin' | 'Project Manager' | 'Developer' | 'Designer' | 'QA';
  email: string;
  phone?: string;
  assignedProjects?: string[]; // project ids
  status: 'active' | 'suspended';
}

export interface Contract {
  id: string;
  name: string;
  clientId: string;
  projectId: string;
  fileUrl?: string;
  fileName?: string;
  status: 'Draft' | 'Sent' | 'Signed' | 'Expired' | 'Cancelled';
  signedDate?: string;
  expiryDate?: string;
  created_at: string;
}

export interface Invoice {
  id: string; // e.g. INV-2026-001
  clientId: string;
  projectId: string;
  amount: number;
  dueDate: string;
  status: 'Draft' | 'Pending' | 'Paid' | 'Overdue' | 'Cancelled';
  paidDate?: string;
  created_at: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  created_at: string;
}

export interface FileRecord {
  id: string;
  name: string;
  size: number;
  type: string; // e.g., 'application/pdf'
  url: string;
  attachedToType: 'lead' | 'client' | 'project' | 'contract';
  attachedToId: string;
  uploadedBy: string;
  created_at: string;
}

export interface CustomService {
  id: string;
  name: string;
  description?: string;
  created_at: string;
}

export interface AdminSession {
  isLoggedIn: boolean;
  username: string;
  role: UserRole;
  email: string;
  loginTime: string;
}
