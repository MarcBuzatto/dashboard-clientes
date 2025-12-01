import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const [clientsRes, projectsRes] = await Promise.all([
        supabase.from("clients").select("id", { count: "exact" }),
        supabase.from("projects").select("*"),
      ]);

      if (clientsRes.error) throw clientsRes.error;
      if (projectsRes.error) throw projectsRes.error;

      const projects = projectsRes.data || [];
      const totalClients = clientsRes.count || 0;

      const totalReceived = projects.reduce((acc, p) => acc + Number(p.paid_value || 0), 0);
      const totalPending = projects.reduce((acc, p) => acc + (Number(p.total_value || 0) - Number(p.paid_value || 0)), 0);
      const activeProjects = projects.filter((p) => p.status === "em_andamento").length;
      const completedProjects = projects.filter((p) => p.status === "entregue").length;
      const ticketMedio = projects.length > 0 ? totalReceived / projects.filter(p => Number(p.paid_value) > 0).length : 0;

      // Monthly data for chart
      const monthlyData = getMonthlyData(projects);

      return {
        totalReceived,
        totalPending,
        totalClients,
        activeProjects,
        completedProjects,
        ticketMedio: isNaN(ticketMedio) ? 0 : ticketMedio,
        monthlyData,
      };
    },
  });
}

function getMonthlyData(projects: any[]) {
  const months = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  const currentYear = new Date().getFullYear();

  const monthlyData = months.map((month, index) => {
    const monthProjects = projects.filter((p) => {
      const date = new Date(p.created_at);
      return date.getMonth() === index && date.getFullYear() === currentYear;
    });

    const received = monthProjects.reduce((acc, p) => acc + Number(p.paid_value || 0), 0);
    const pending = monthProjects.reduce((acc, p) => acc + (Number(p.total_value || 0) - Number(p.paid_value || 0)), 0);

    return { name: month, recebido: received, pendente: pending };
  });

  return monthlyData;
}
