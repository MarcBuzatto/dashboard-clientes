import { MainLayout } from "@/components/layout/MainLayout";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { formatCurrency } from "@/lib/format";
import {
  DollarSign,
  Clock,
  Users,
  FolderKanban,
  CheckCircle,
  TrendingUp,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: stats, isLoading } = useDashboardStats();

  if (isLoading) {
    return (
      <MainLayout>
        <PageHeader title="Dashboard" description="Visão geral do seu negócio" />
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <PageHeader title="Dashboard" description="Visão geral do seu negócio" />

      <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Recebido"
          value={formatCurrency(stats?.totalReceived || 0)}
          icon={DollarSign}
          variant="success"
        />
        <StatCard
          title="Total Pendente"
          value={formatCurrency(stats?.totalPending || 0)}
          icon={Clock}
          variant="warning"
        />
        <StatCard
          title="Ticket Médio"
          value={formatCurrency(stats?.ticketMedio || 0)}
          icon={TrendingUp}
        />
        <StatCard
          title="Clientes"
          value={stats?.totalClients || 0}
          icon={Users}
        />
        <StatCard
          title="Projetos Ativos"
          value={stats?.activeProjects || 0}
          icon={FolderKanban}
          variant="default"
        />
        <StatCard
          title="Projetos Concluídos"
          value={stats?.completedProjects || 0}
          icon={CheckCircle}
          variant="success"
        />
      </div>

      {/* Chart */}
      <div className="mt-8 rounded-xl border border-border bg-card p-6">
        <h2 className="mb-6 text-lg font-semibold text-foreground">
          Progresso Financeiro Mensal
        </h2>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats?.monthlyData || []}>
              <defs>
                <linearGradient id="colorRecebido" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(142, 76%, 36%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(142, 76%, 36%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorPendente" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(0, 0%, 18%)" />
              <XAxis
                dataKey="name"
                stroke="hsl(0, 0%, 55%)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="hsl(0, 0%, 55%)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `R$${value / 1000}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(0, 0%, 10%)",
                  border: "1px solid hsl(0, 0%, 18%)",
                  borderRadius: "8px",
                }}
                labelStyle={{ color: "hsl(0, 0%, 95%)" }}
                formatter={(value: number) => formatCurrency(value)}
              />
              <Area
                type="monotone"
                dataKey="recebido"
                stroke="hsl(142, 76%, 36%)"
                fillOpacity={1}
                fill="url(#colorRecebido)"
                name="Recebido"
              />
              <Area
                type="monotone"
                dataKey="pendente"
                stroke="hsl(38, 92%, 50%)"
                fillOpacity={1}
                fill="url(#colorPendente)"
                name="Pendente"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </MainLayout>
  );
}
