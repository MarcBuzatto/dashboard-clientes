import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Installment } from "@/types/database";
import { toast } from "@/hooks/use-toast";

export function useInstallments(projectId: string) {
  return useQuery({
    queryKey: ["installments", projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("installments")
        .select("*")
        .eq("project_id", projectId)
        .order("installment_number", { ascending: true });

      if (error) throw error;
      return data as Installment[];
    },
    enabled: !!projectId,
  });
}

export function useCreateInstallments() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (installments: Omit<Installment, "id" | "created_at">[]) => {
      const { data, error } = await supabase
        .from("installments")
        .insert(installments)
        .select();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["installments"] });
    },
    onError: (error) => {
      toast({ title: "Erro ao criar parcelas", description: error.message, variant: "destructive" });
    },
  });
}

export function useUpdateInstallment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...installment }: Partial<Installment> & { id: string }) => {
      const { data, error } = await supabase
        .from("installments")
        .update(installment)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["installments"] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast({ title: "Parcela atualizada!" });
    },
    onError: (error) => {
      toast({ title: "Erro ao atualizar parcela", description: error.message, variant: "destructive" });
    },
  });
}

export function useDeleteInstallments() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (projectId: string) => {
      const { error } = await supabase.from("installments").delete().eq("project_id", projectId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["installments"] });
    },
  });
}
