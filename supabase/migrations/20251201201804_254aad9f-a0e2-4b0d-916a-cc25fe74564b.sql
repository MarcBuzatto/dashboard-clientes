-- Create enum types
CREATE TYPE project_type AS ENUM ('site', 'landing_page', 'automacao', 'copy', 'design', 'app', 'sistema', 'outro');
CREATE TYPE project_status AS ENUM ('em_andamento', 'entregue', 'manutencao', 'cancelado');
CREATE TYPE payment_method AS ENUM ('pix', 'cartao', 'boleto', 'transferencia', 'dinheiro');
CREATE TYPE payment_status AS ENUM ('pago', 'pendente', 'atrasado', 'parcialmente_pago');

-- Clients table
CREATE TABLE public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  company TEXT,
  email TEXT,
  phone TEXT,
  city TEXT,
  state TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Projects table
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES public.clients(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  type project_type NOT NULL DEFAULT 'site',
  technologies TEXT[] DEFAULT '{}',
  hosting TEXT,
  domain TEXT,
  status project_status NOT NULL DEFAULT 'em_andamento',
  due_date DATE,
  delivery_date DATE,
  description TEXT,
  total_value DECIMAL(10,2) DEFAULT 0,
  paid_value DECIMAL(10,2) DEFAULT 0,
  payment_method payment_method,
  is_installment BOOLEAN DEFAULT false,
  payment_status payment_status DEFAULT 'pendente',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Installments table
CREATE TABLE public.installments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE NOT NULL,
  installment_number INTEGER NOT NULL,
  value DECIMAL(10,2) NOT NULL,
  due_date DATE,
  paid_date DATE,
  is_paid BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.installments ENABLE ROW LEVEL SECURITY;

-- Public access policies (for now, without auth)
CREATE POLICY "Allow all access to clients" ON public.clients FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to projects" ON public.projects FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to installments" ON public.installments FOR ALL USING (true) WITH CHECK (true);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers
CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON public.clients FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();