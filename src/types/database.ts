export type ProjectType = 'site' | 'landing_page' | 'automacao' | 'copy' | 'design' | 'app' | 'sistema' | 'outro';
export type ProjectStatus = 'em_andamento' | 'entregue' | 'manutencao' | 'cancelado';
export type PaymentMethod = 'pix' | 'cartao' | 'boleto' | 'transferencia' | 'dinheiro';
export type PaymentStatus = 'pago' | 'pendente' | 'atrasado' | 'parcialmente_pago';

export interface Client {
  id: string;
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  city?: string;
  state?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  client_id: string;
  name: string;
  type: ProjectType;
  technologies: string[];
  hosting?: string;
  domain?: string;
  status: ProjectStatus;
  due_date?: string;
  delivery_date?: string;
  description?: string;
  total_value: number;
  paid_value: number;
  payment_method?: PaymentMethod;
  is_installment: boolean;
  payment_status: PaymentStatus;
  created_at: string;
  updated_at: string;
  client?: Client;
}

export interface Installment {
  id: string;
  project_id: string;
  installment_number: number;
  value: number;
  due_date?: string;
  paid_date?: string;
  is_paid: boolean;
  created_at: string;
}

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  site: 'Site',
  landing_page: 'Landing Page',
  automacao: 'Automação',
  copy: 'Copy',
  design: 'Design',
  app: 'Aplicativo',
  sistema: 'Sistema',
  outro: 'Outro',
};

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  em_andamento: 'Em Andamento',
  entregue: 'Entregue',
  manutencao: 'Manutenção',
  cancelado: 'Cancelado',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  pix: 'PIX',
  cartao: 'Cartão',
  boleto: 'Boleto',
  transferencia: 'Transferência',
  dinheiro: 'Dinheiro',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pago: 'Pago',
  pendente: 'Pendente',
  atrasado: 'Atrasado',
  parcialmente_pago: 'Parcialmente Pago',
};
