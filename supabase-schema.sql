-- SUPABASE DATABASE SCHEMA SCRIPTS FOR DEVGEN AGENCY MANAGEMENT ADMIN SYSTEM
-- Create tables, set up relationships, indexes, foreign keys, and RLS policies

-- Enable UUID generation extension if not already active
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

---------------------------------------------------------
-- 1. Profiles Table (Extends Supabase Auth users)
---------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('Owner', 'Admin', 'Project Manager', 'Developer', 'Designer', 'QA', 'Client')),
  phone TEXT,
  avatar_url TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Profiles are viewable by authenticated users" 
  ON public.profiles FOR SELECT 
  TO authenticated 
  USING (true);

CREATE POLICY "Users can update their own profile" 
  ON public.profiles FOR UPDATE 
  TO authenticated 
  USING (auth.uid() = id);

CREATE POLICY "Admins/Owners can insert or update any profile" 
  ON public.profiles FOR ALL 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role IN ('Owner', 'Admin')
    )
  );

---------------------------------------------------------
-- 2. Services Table (Default & Custom Project Types)
---------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed Default Services
INSERT INTO public.services (name, description) VALUES
  ('Web Design', 'Aesthetic and functional digital user interface solutions'),
  ('Website Development', 'Optimized and responsive marketing websites'),
  ('Web Application Development', 'Robust full-stack SaaS portals'),
  ('Mobile App Development', 'Native Android and iOS experiences'),
  ('UI/UX Design', 'Wireframing, prototypes, and layout specification systems'),
  ('Graphic Design', 'Corporate branding, asset designs, and vector components'),
  ('Virtual Assistant', 'Task automation and operational management support'),
  ('SEO', 'Search engine optimizations and content structure alignments'),
  ('AI Automation', 'Large Language Model integrations and smart pipelines')
ON CONFLICT (name) DO NOTHING;

-- Enable RLS on services
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

-- Services Policies
CREATE POLICY "Services are readable by everyone" 
  ON public.services FOR SELECT 
  USING (true);

CREATE POLICY "Only Admin/Owner can alter services" 
  ON public.services FOR ALL 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role IN ('Owner', 'Admin')
    )
  );

---------------------------------------------------------
-- 3. Clients Table
---------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  company TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on clients
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

-- Clients Policies
CREATE POLICY "Clients are viewable by agency team" 
  ON public.clients FOR SELECT 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role != 'Client'
    )
  );

CREATE POLICY "Clients can view their own client record" 
  ON public.clients FOR SELECT 
  TO authenticated 
  USING (email = (SELECT email FROM public.profiles WHERE profiles.id = auth.uid()));

CREATE POLICY "Admin/Owner/PM can modify client profiles" 
  ON public.clients FOR ALL 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role IN ('Owner', 'Admin', 'Project Manager')
    )
  );

---------------------------------------------------------
-- 4. Leads Table (Direct from Website and Admin created)
---------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  requested_service TEXT REFERENCES public.services(name) ON DELETE SET NULL,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Qualified', 'Proposal Sent', 'Converted', 'Lost')),
  notes TEXT,
  queue_priority TEXT DEFAULT 'B2_STANDARD',
  checksum TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on leads
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Leads Policies
CREATE POLICY "Public users can insert leads (website contact form)" 
  ON public.leads FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Leads are viewable by team members" 
  ON public.leads FOR SELECT 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role != 'Client'
    )
  );

CREATE POLICY "Admin/Owner/PM can write/modify leads" 
  ON public.leads FOR ALL 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role IN ('Owner', 'Admin', 'Project Manager')
    )
  );

---------------------------------------------------------
-- 5. Team Members Table (Sub-management table connected to profiles)
---------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.team_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('Owner', 'Admin', 'Project Manager', 'Developer', 'Designer', 'QA')),
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on team_members
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Team members readable by authenticated users" 
  ON public.team_members FOR SELECT 
  TO authenticated 
  USING (true);

CREATE POLICY "Admin/Owner can edit team members" 
  ON public.team_members FOR ALL 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role IN ('Owner', 'Admin')
    )
  );

---------------------------------------------------------
-- 6. Projects Table
---------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  project_type TEXT NOT NULL REFERENCES public.services(name) ON DELETE SET DEFAULT DEFAULT 'Website Development',
  client_name TEXT NOT NULL,
  client_email TEXT NOT NULL,
  client_phone TEXT,
  service_type TEXT NOT NULL REFERENCES public.services(name) ON DELETE SET DEFAULT DEFAULT 'Website Development',
  description TEXT NOT NULL,
  budget TEXT NOT NULL,
  start_date DATE NOT NULL,
  deadline DATE NOT NULL,
  assigned_team_member_id UUID REFERENCES public.team_members(id) ON DELETE SET NULL,
  priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent')),
  status TEXT NOT NULL DEFAULT 'Inquiry' CHECK (status IN (
    'Inquiry', 'Quotation Sent', 'Waiting for Approval', 'Approved', 'Planning', 
    'Design', 'Development', 'Testing', 'Client Review', 'Revision', 'Completed', 
    'On Hold', 'Cancelled'
  )),
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress IN (0, 25, 50, 75, 100)),
  notes TEXT,
  attachments TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on projects
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Projects Policies
CREATE POLICY "Projects are viewable by team members" 
  ON public.projects FOR SELECT 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role != 'Client'
    )
  );

CREATE POLICY "Clients can view their own projects" 
  ON public.projects FOR SELECT 
  TO authenticated 
  USING (client_email = (SELECT email FROM public.profiles WHERE profiles.id = auth.uid()));

CREATE POLICY "Admins/PMs can modify projects" 
  ON public.projects FOR ALL 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role IN ('Owner', 'Admin', 'Project Manager')
    )
  );

---------------------------------------------------------
-- 7. Project Status History Table (Audit log for workflow)
---------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.project_status_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  old_status TEXT NOT NULL,
  new_status TEXT NOT NULL,
  changed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  changed_at TIMESTAMPTZ DEFAULT NOW(),
  comment TEXT
);

-- Enable RLS on project_status_history
ALTER TABLE public.project_status_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Project status history viewable by project viewers" 
  ON public.project_status_history FOR SELECT 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.projects 
      WHERE projects.id = project_status_history.project_id AND (
        -- Agency team
        EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role != 'Client')
        OR
        -- Associated Client
        projects.client_email = (SELECT email FROM public.profiles WHERE profiles.id = auth.uid())
      )
    )
  );

CREATE POLICY "Authenticated team can insert history" 
  ON public.project_status_history FOR INSERT 
  TO authenticated 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role != 'Client'
    )
  );

---------------------------------------------------------
-- 8. Tasks Table
---------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  assigned_to_id UUID REFERENCES public.team_members(id) ON DELETE SET NULL,
  due_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'To Do' CHECK (status IN ('To Do', 'In Progress', 'In Review', 'Completed')),
  priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on tasks
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tasks readable by project viewers" 
  ON public.tasks FOR SELECT 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.projects 
      WHERE projects.id = tasks.project_id AND (
        EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role != 'Client')
        OR
        projects.client_email = (SELECT email FROM public.profiles WHERE profiles.id = auth.uid())
      )
    )
  );

CREATE POLICY "Team members can edit tasks" 
  ON public.tasks FOR ALL 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role != 'Client'
    )
  );

---------------------------------------------------------
-- 9. Contracts Table
---------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contracts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  file_url TEXT,
  file_name TEXT,
  status TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Sent', 'Signed', 'Expired', 'Cancelled')),
  signed_date TIMESTAMPTZ,
  expiry_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on contracts
ALTER TABLE public.contracts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Contracts viewable by team" 
  ON public.contracts FOR SELECT 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role != 'Client'
    )
  );

CREATE POLICY "Clients can view their own contracts" 
  ON public.contracts FOR SELECT 
  TO authenticated 
  USING (
    client_id = (
      SELECT clients.id FROM public.clients 
      WHERE clients.email = (SELECT email FROM public.profiles WHERE profiles.id = auth.uid())
    )
  );

CREATE POLICY "Admins/Owners can edit contracts" 
  ON public.contracts FOR ALL 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role IN ('Owner', 'Admin')
    )
  );

---------------------------------------------------------
-- 10. Invoices Table
---------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.invoices (
  id TEXT PRIMARY KEY, -- e.g. INV-2026-001
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  amount NUMERIC(12, 2) NOT NULL,
  due_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Pending', 'Paid', 'Overdue', 'Cancelled')),
  paid_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on invoices
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Invoices viewable by team" 
  ON public.invoices FOR SELECT 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role != 'Client'
    )
  );

CREATE POLICY "Clients can view their own invoices" 
  ON public.invoices FOR SELECT 
  TO authenticated 
  USING (
    client_id = (
      SELECT clients.id FROM public.clients 
      WHERE clients.email = (SELECT email FROM public.profiles WHERE profiles.id = auth.uid())
    )
  );

CREATE POLICY "Admins/PMs can edit invoices" 
  ON public.invoices FOR ALL 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role IN ('Owner', 'Admin', 'Project Manager')
    )
  );

---------------------------------------------------------
-- 11. Notifications Table
---------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'error')),
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Notifications viewable by team" 
  ON public.notifications FOR SELECT 
  TO authenticated 
  USING (true);

CREATE POLICY "Everyone authenticated can update read status" 
  ON public.notifications FOR UPDATE 
  TO authenticated 
  USING (true);

---------------------------------------------------------
-- 12. Files Table (Links to Storage bucket)
---------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  size INTEGER NOT NULL,
  type TEXT NOT NULL,
  url TEXT NOT NULL,
  attached_to_type TEXT NOT NULL CHECK (attached_to_type IN ('lead', 'client', 'project', 'contract')),
  attached_to_id UUID NOT NULL,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on files
ALTER TABLE public.files ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Files are readable by team" 
  ON public.files FOR SELECT 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role != 'Client'
    )
  );

CREATE POLICY "Clients can read files attached to their own projects/contracts" 
  ON public.files FOR SELECT 
  TO authenticated 
  USING (
    (attached_to_type = 'project' AND EXISTS (
      SELECT 1 FROM public.projects 
      WHERE projects.id = files.attached_to_id 
      AND projects.client_email = (SELECT email FROM public.profiles WHERE profiles.id = auth.uid())
    )) OR 
    (attached_to_type = 'contract' AND EXISTS (
      SELECT 1 FROM public.contracts 
      JOIN public.clients ON clients.id = contracts.client_id
      WHERE contracts.id = files.attached_to_id 
      AND clients.email = (SELECT email FROM public.profiles WHERE profiles.id = auth.uid())
    ))
  );

CREATE POLICY "Authenticated users can upload files" 
  ON public.files FOR INSERT 
  TO authenticated 
  WITH CHECK (true);

---------------------------------------------------------
-- Optimizations & Automated Triggers
---------------------------------------------------------

-- Create Database Indexes for fast querying
CREATE INDEX IF NOT EXISTS idx_projects_client_email ON public.projects(client_email);
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);
CREATE INDEX IF NOT EXISTS idx_tasks_project_id ON public.tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_invoices_client_id ON public.invoices(client_id);
CREATE INDEX IF NOT EXISTS idx_files_attached ON public.files(attached_to_type, attached_to_id);

-- Automate status history logs with a PL/pgSQL Function and Trigger
CREATE OR REPLACE FUNCTION log_project_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.project_status_history (project_id, old_status, new_status, changed_by, comment)
    VALUES (
      NEW.id, 
      OLD.status, 
      NEW.status, 
      auth.uid(), 
      'Automated workflow log transition.'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER tr_project_status_changed
  AFTER UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION log_project_status_change();
