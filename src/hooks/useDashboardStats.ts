import { useQuery } from "@tanstack/react-query";
import { db } from "@/integrations/firebase/client";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    queryFn: async () => {
      const clientsQ = query(collection(db, "clients"));
      const projectsQ = query(collection(db, "projects"), orderBy("created_at", "desc"), limit(500));
      const [clientsSnap, projectsSnap] = await Promise.all([
        getDocs(clientsQ),
        getDocs(projectsQ),
      ]);

      const projects = projectsSnap.docs.map(d => ({ id: d.id, ...(d.data() as any) }));
      const totalClients = clientsSnap.size;

      const totalReceived = projects.reduce((acc, p) => acc + Number(p.paid_value || 0), 0);
      const totalPending = projects.reduce((acc, p) => acc + (Number(p.total_value || 0) - Number(p.paid_value || 0)), 0);
      const activeProjects = projects.filter((p) => p.status === "em_andamento").length;
      const completedProjects = projects.filter((p) => p.status === "entregue").length;
      const ticketMedio = projects.length > 0 ? totalReceived / projects.filter(p => Number(p.paid_value) > 0).length : 0;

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
