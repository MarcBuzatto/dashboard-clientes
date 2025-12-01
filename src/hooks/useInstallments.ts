import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Installment } from "@/types/database";
import { toast } from "@/hooks/use-toast";
import { db, nowIso } from "@/integrations/firebase/client";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  getDoc,
} from "firebase/firestore";

export function useInstallments(projectId: string) {
  return useQuery({
    queryKey: ["installments", projectId],
    queryFn: async () => {
      // Evita índice composto (where + orderBy) e ordena em memória
      const q = query(collection(db, "installments"), where("project_id", "==", projectId));
      const snap = await getDocs(q);
      const items = snap.docs.map(d => ({ id: d.id, ...(d.data() as any) })) as Installment[];
      return items.sort((a, b) => Number(a.installment_number) - Number(b.installment_number));
    },
    enabled: !!projectId,
  });
}

export function useCreateInstallments() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (installments: Omit<Installment, "id" | "created_at">[]) => {
      const created_at = nowIso();
      const results: Installment[] = [];
      for (const inst of installments) {
        const ref = await addDoc(collection(db, "installments"), { ...inst, created_at });
        const snap = await getDoc(ref);
        results.push({ id: ref.id, ...(snap.data() as any) } as Installment);
      }
      return results;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["installments"] });
    },
    onError: (error) => {
      toast({ title: "Erro ao criar parcelas", description: (error as Error).message, variant: "destructive" });
    },
  });
}

export function useUpdateInstallment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...installment }: Partial<Installment> & { id: string }) => {
      const ref = doc(db, "installments", id);
      await updateDoc(ref, { ...installment });
      const snap = await getDoc(ref);
      return { id: snap.id, ...(snap.data() as any) } as Installment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["installments"] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast({ title: "Parcela atualizada!" });
    },
    onError: (error) => {
      toast({ title: "Erro ao atualizar parcela", description: (error as Error).message, variant: "destructive" });
    },
  });
}

export function useDeleteInstallments() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (projectId: string) => {
      // Exclusão em lote simples (carrega e deleta)
      const q = query(collection(db, "installments"), where("project_id", "==", projectId));
      const snap = await getDocs(q);
      await Promise.all(snap.docs.map(d => deleteDoc(doc(db, "installments", d.id))));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["installments"] });
    },
  });
}
