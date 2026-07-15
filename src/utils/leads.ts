import { Lead } from "../types";
import { db } from "./db";

export function getLeads(): Lead[] {
  return db.getLeads();
}

export function saveLeads(leads: Lead[]): void {
  // Backwards compatibility
  localStorage.setItem("devengine-leads", JSON.stringify(leads));
}

export function addLead(leadData: Omit<Lead, "id" | "timestamp" | "status" | "queuePriority" | "checksum">): Lead {
  return db.addLead(leadData);
}

export function updateLeadStatus(id: string, status: Lead["status"]): Lead[] {
  return db.updateLead(id, { status });
}

export function updateLeadNotes(id: string, notes: string): Lead[] {
  return db.updateLead(id, { notes });
}

export function deleteLead(id: string): Lead[] {
  return db.deleteLead(id);
}
