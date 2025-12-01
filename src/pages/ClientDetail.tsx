import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useClient, useDeleteClient } from "@/hooks/useClients";
import { useClientProjects } from "@/hooks/useProjects";
import { ClientForm } from "@/components/clients/ClientForm";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { StatusBadge } from "@/components/ui/status-badge";
import { PROJECT_TYPE_LABELS } from "@/types/database";
import { formatCurrency, formatDate, formatPhone } from "@/lib/format";
import {
  ArrowLeft,
  Pencil,
  Plus,
  Mail,
  Phone,
  MapPin,
  Building,
  FileText,
  DollarSign,
  Clock,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function ClientDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: client, isLoading: clientLoading } = useClient(id!);
  const { data: projects, isLoading: projectsLoading } = useClientProjects(id!);
  const deleteClient = useDeleteClient();

  const [editFormOpen, setEditFormOpen] = useState(false);
  const [projectFormOpen, setProjectFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const totalSpent = projects?.reduce((acc, p) => acc + Number(p.paid_value || 0), 0) || 0;
  const totalPending = projects?.reduce((acc, p) => acc + (Number(p.total_value || 0) - Number(p.paid_value || 0)), 0) || 0;

  const handleDelete = async () => {
    await deleteClient.mutateAsync(id!);
    navigate("/clientes");
  };

  if (clientLoading) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-48" />
          <div className="grid gap-6 md:grid-cols-2">
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!client) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center py-12">
          <p className="text-muted-foreground">Cliente não encontrado</p>
          <Button variant="link" onClick={() => navigate("/clientes")}>
            Voltar para clientes
          </Button>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/clientes")}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>

        <PageHeader title={client.name} description={client.company || "Cliente"}>
          <Button variant="outline" onClick={() => setEditFormOpen(true)}>
            <Pencil className="mr-2 h-4 w-4" />
            Editar
          </Button>
          <Button onClick={() => setProjectFormOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Novo Projeto
          </Button>
        </PageHeader>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Client Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Informações do Cliente</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {client.company && (
              <div className="flex items-center gap-3 text-sm">
                <Building className="h-4 w-4 text-muted-foreground" />
                <span>{client.company}</span>
              </div>
            )}
            {client.email && (
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a href={`mailto:${client.email}`} className="text-primary hover:underline">
                  {client.email}
                </a>
              </div>
            )}
            {client.phone && (
              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{formatPhone(client.phone)}</span>
              </div>
            )}
            {(client.city || client.state) && (
              <div className="flex items-center gap-3 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>
                  {client.city && client.state
                    ? `${client.city}, ${client.state}`
                    : client.city || client.state}
                </span>
              </div>
            )}
            {client.notes && (
              <div className="flex items-start gap-3 text-sm">
                <FileText className="mt-0.5 h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">{client.notes}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Financial Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Resumo Financeiro</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-success/10 p-4">
              <div className="flex items-center gap-3">
                <DollarSign className="h-5 w-5 text-success" />
                <span className="text-sm font-medium">Total Pago</span>
              </div>
              <span className="text-lg font-bold text-success">
                {formatCurrency(totalSpent)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-warning/10 p-4">
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-warning" />
                <span className="text-sm font-medium">Pendências</span>
              </div>
              <span className="text-lg font-bold text-warning">
                {formatCurrency(totalPending)}
              </span>
            </div>
            <div className="text-center text-sm text-muted-foreground">
              {projects?.length || 0} projeto(s) registrado(s)
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Projects List */}
      <div className="mt-6">
        <h2 className="mb-4 text-lg font-semibold">Projetos</h2>
        <div className="rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Projeto</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Pagamento</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Entrega</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projectsLoading ? (
                [...Array(3)].map((_, i) => (
                  <TableRow key={i}>
                    {[...Array(6)].map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : projects?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                    Nenhum projeto cadastrado
                  </TableCell>
                </TableRow>
              ) : (
                projects?.map((project) => (
                  <TableRow
                    key={project.id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/projetos/${project.id}`)}
                  >
                    <TableCell className="font-medium">{project.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {PROJECT_TYPE_LABELS[project.type]}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={project.status} type="project" />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={project.payment_status} type="payment" />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatCurrency(project.total_value)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(project.due_date)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <ClientForm
        open={editFormOpen}
        onOpenChange={setEditFormOpen}
        client={client}
      />

      <ProjectForm
        open={projectFormOpen}
        onOpenChange={setProjectFormOpen}
        defaultClientId={id}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir cliente?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Todos os projetos associados também serão excluídos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </MainLayout>
  );
}
