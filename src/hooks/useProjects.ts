import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Project, ProjectStatus, PaymentStatus, Client } from "@/types/database";
import { toast } from "@/hooks/use-toast";
import { db, nowIso } from "@/integrations/firebase/client";
import {
  collection,
  getDocs,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  limit,
  startAfter,
  QueryConstraint,
} from "firebase/firestore";

interface ProjectFilters {
  clientId?: string;
  status?: ProjectStatus;
  paymentStatus?: PaymentStatus;
  technology?: string;
}

export function useProjects(filters?: ProjectFilters) {
  return useQuery({
    queryKey: ["projects", filters],
    // reduz re-fetch frequente em navegação
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const constraints: QueryConstraint[] = [];
      if (filters?.clientId) constraints.push(where("client_id", "==", filters.clientId));
      if (filters?.status) constraints.push(where("status", "==", filters.status));
      if (filters?.paymentStatus) constraints.push(where("payment_status", "==", filters.paymentStatus));
      // Se não houver filtros (apenas listagem), podemos ordenar e limitar no servidor
      const hasFilters = constraints.length > 0;
      const base = collection(db, "projects");
      const q = hasFilters ? query(base, ...constraints) : query(base, orderBy("created_at", "desc"), limit(50));
      const snap = await getDocs(q);
      let projects = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as Project[];
      if (!hasFilters) {
        // já vindo ordenado/limitado do servidor
      } else {
        // ordenar localmente por created_at desc quando houver filtros
        projects = projects.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
      }
      if (filters?.technology) projects = projects.filter(p => p.technologies?.includes(filters.technology!));

      // Carrega clientes associados em lotes de até 10 via where("__name__", "in", ...)
      const clientIds = Array.from(new Set(projects.map(p => p.client_id).filter(Boolean))) as string[];
      const clientsMap: Record<string, Client> = {};

      const batches: string[][] = [];
      for (let i = 0; i < clientIds.length; i += 10) {
        batches.push(clientIds.slice(i, i + 10));
      }
      await Promise.all(batches.map(async (batch) => {
        if (batch.length === 0) return;
        const qs = query(collection(db, "clients"), where("__name__", "in", batch));
        const ss = await getDocs(qs);
        ss.forEach(docSnap => {
          clientsMap[docSnap.id] = { id: docSnap.id, ...(docSnap.data() as any) } as Client;
        });
      }));

      return projects.map(p => ({ ...p, client: clientsMap[p.client_id] }));
    },
  });
}

export function useProject(id: string) {
  return useQuery({
    queryKey: ["projects", id],
    queryFn: async () => {
      const pref = doc(db, "projects", id);
      const psnap = await getDoc(pref);
      if (!psnap.exists()) return null;
      const project = { id: psnap.id, ...(psnap.data() as any) } as Project;
      if (project.client_id) {
        const cref = doc(db, "clients", project.client_id);
        const csnap = await getDoc(cref);
        if (csnap.exists()) project.client = { id: csnap.id, ...(csnap.data() as any) } as Client;
      }
      return project;
    },
    enabled: !!id,
  });
}

export function useClientProjects(clientId: string) {
  return useQuery({
    queryKey: ["projects", "client", clientId],
    queryFn: async () => {
      // Evita necessidade de índice composto em Firestore (where + orderBy)
      const q = query(collection(db, "projects"), where("client_id", "==", clientId));
      const snap = await getDocs(q);
      const items = snap.docs.map(d => ({ id: d.id, ...(d.data() as any) })) as Project[];
      // Ordena em memória por created_at desc
      return items.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
    },
    enabled: !!clientId,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (project: Omit<Project, "id" | "created_at" | "updated_at" | "client">) => {
      const created_at = nowIso();
      const updated_at = created_at;
      const ref = await addDoc(collection(db, "projects"), { ...project, created_at, updated_at });
      const snap = await getDoc(ref);
      return { id: ref.id, ...(snap.data() as any) };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast({ title: "Projeto criado com sucesso!" });
    },
    onError: (error) => {
      toast({ title: "Erro ao criar projeto", description: (error as Error).message, variant: "destructive" });
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...project }: Partial<Project> & { id: string }) => {
      const ref = doc(db, "projects", id);
      const { client, ...projectData } = project as any;
      const updated_at = nowIso();
      await updateDoc(ref, { ...projectData, updated_at });
      const snap = await getDoc(ref);
      return { id: snap.id, ...(snap.data() as any) };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast({ title: "Projeto atualizado com sucesso!" });
    },
    onError: (error) => {
      toast({ title: "Erro ao atualizar projeto", description: (error as Error).message, variant: "destructive" });
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const ref = doc(db, "projects", id);
      await deleteDoc(ref);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast({ title: "Projeto excluído com sucesso!" });
    },
    onError: (error) => {
      toast({ title: "Erro ao excluir projeto", description: (error as Error).message, variant: "destructive" });
    },
  });
}
