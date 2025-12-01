import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Client } from "@/types/database";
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
} from "firebase/firestore";

function mapClientSnapshot(id: string, data: any): Client {
  return {
    id,
    name: data.name || "",
    company: data.company,
    email: data.email,
    phone: data.phone,
    city: data.city,
    state: data.state,
    notes: data.notes,
    created_at: data.created_at,
    updated_at: data.updated_at,
  };
}

export function useClients() {
  return useQuery({
    queryKey: ["clients"],
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    queryFn: async () => {
      const q = query(collection(db, "clients"), orderBy("created_at", "desc"));
      const snap = await getDocs(q);
      return snap.docs.map((d) => mapClientSnapshot(d.id, d.data()));
    },
  });
}

export function useClient(id: string) {
  return useQuery({
    queryKey: ["clients", id],
    queryFn: async () => {
      const ref = doc(db, "clients", id);
      const snap = await getDoc(ref);
      if (!snap.exists()) return null;
      return mapClientSnapshot(snap.id, snap.data());
    },
    enabled: !!id,
  });
}

export function useCreateClient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (client: Omit<Client, "id" | "created_at" | "updated_at">) => {
      const created_at = nowIso();
      const updated_at = created_at;
      const ref = await addDoc(collection(db, "clients"), {
        ...client,
        created_at,
        updated_at,
      });
      const snap = await getDoc(ref);
      return mapClientSnapshot(ref.id, snap.data());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      toast({ title: "Cliente criado com sucesso!" });
    },
    onError: (error) => {
      toast({ title: "Erro ao criar cliente", description: (error as Error).message, variant: "destructive" });
    },
  });
}

export function useUpdateClient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...client }: Partial<Client> & { id: string }) => {
      const ref = doc(db, "clients", id);
      const updated_at = nowIso();
      await updateDoc(ref, { ...client, updated_at });
      const snap = await getDoc(ref);
      return mapClientSnapshot(snap.id, snap.data());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      toast({ title: "Cliente atualizado com sucesso!" });
    },
    onError: (error) => {
      toast({ title: "Erro ao atualizar cliente", description: (error as Error).message, variant: "destructive" });
    },
  });
}

export function useDeleteClient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const ref = doc(db, "clients", id);
      await deleteDoc(ref);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      toast({ title: "Cliente excluído com sucesso!" });
    },
    onError: (error) => {
      toast({ title: "Erro ao excluir cliente", description: (error as Error).message, variant: "destructive" });
    },
  });
}
