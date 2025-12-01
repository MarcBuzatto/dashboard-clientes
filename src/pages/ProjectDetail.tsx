import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useProject, useDeleteProject } from "@/hooks/useProjects";
import { useInstallments, useUpdateInstallment } from "@/hooks/useInstallments";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { StatusBadge } from "@/components/ui/status-badge";
import { PROJECT_TYPE_LABELS, PAYMENT_METHOD_LABELS } from "@/types/database";
import { formatCurrency, formatDate } from "@/lib/format";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Calendar,
  Globe,
  Server,
  Code,
  User,
  DollarSign,
  Clock,
  CheckCircle,
  ExternalLink,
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
import { Checkbox } from "@/components/ui/checkbox";

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: project, isLoading: projectLoading } = useProject(id!);
  const { data: installments } = useInstallments(id!);
  const deleteProject = useDeleteProject();
  const updateInstallment = useUpdateInstallment();

  const [editFormOpen, setEditFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const handleDelete = async () => {
    await deleteProject.mutateAsync(id!);
    navigate("/projetos");
  };

  const toggleInstallmentPaid = async (installmentId: string, isPaid: boolean) => {
    await updateInstallment.mutateAsync({
      id: installmentId,
      is_paid: !isPaid,
      paid_date: !isPaid ? new Date().toISOString().split("T")[0] : null,
    });
  };

  if (projectLoading) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-48" />
          <div className="grid gap-6 md:grid-cols-2">
            <Skeleton className="h-96" />
            <Skeleton className="h-96" />
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!project) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center py-12">
          <p className="text-muted-foreground">Projeto não encontrado</p>
          <Button variant="link" onClick={() => navigate("/projetos")}>
            Voltar para projetos
          </Button>
        </div>
      </MainLayout>
    );
  }

  const pendingValue = project.total_value - project.paid_value;

  return (
    <MainLayout>
      <div className="mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/projetos")}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>

        <PageHeader
          title={project.name}
          description={`${PROJECT_TYPE_LABELS[project.type]} • ${project.client?.name}`}
        >
          <div className="flex items-center gap-2">
            <StatusBadge status={project.status} type="project" />
            <StatusBadge status={project.payment_status} type="payment" />
          </div>
          <Button variant="outline" onClick={() => setEditFormOpen(true)}>
            <Pencil className="mr-2 h-4 w-4" />
            Editar
          </Button>
          <Button
            variant="outline"
            className="text-destructive"
            onClick={() => setDeleteDialogOpen(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Excluir
          </Button>
        </PageHeader>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Project Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Detalhes do Projeto</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 text-sm">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Cliente:</span>
              <button
                onClick={() => navigate(`/clientes/${project.client_id}`)}
                className="text-primary hover:underline"
              >
                {project.client?.name}
              </button>
            </div>

            {project.domain && (
              <div className="flex items-center gap-3 text-sm">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Domínio:</span>
                <a
                  href={project.domain.startsWith("http") ? project.domain : `https://${project.domain}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-primary hover:underline"
                >
                  {project.domain}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}

            {project.hosting && (
              <div className="flex items-center gap-3 text-sm">
                <Server className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Hospedagem:</span>
                <span>{project.hosting}</span>
              </div>
            )}

            {project.technologies && project.technologies.length > 0 && (
              <div className="flex items-start gap-3 text-sm">
                <Code className="mt-0.5 h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Tecnologias:</span>
                <div className="flex flex-wrap gap-1">
                  {project.technologies.map((tech) => (
                    <Badge key={tech} variant="secondary" className="text-xs">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {project.description && (
              <div className="border-t border-border pt-4">
                <p className="text-sm text-muted-foreground">{project.description}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Linha do Tempo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-muted/50 p-4">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm">Data Combinada</span>
              </div>
              <span className="font-medium">{formatDate(project.due_date)}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-muted/50 p-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-success" />
                <span className="text-sm">Data de Entrega</span>
              </div>
              <span className="font-medium">{formatDate(project.delivery_date)}</span>
            </div>
          </CardContent>
        </Card>

        {/* Financial */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Financeiro</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-muted/50 p-4">
                <p className="text-xs text-muted-foreground">Valor Total</p>
                <p className="text-xl font-bold">{formatCurrency(project.total_value)}</p>
              </div>
              <div className="rounded-lg bg-success/10 p-4">
                <p className="text-xs text-success">Valor Pago</p>
                <p className="text-xl font-bold text-success">
                  {formatCurrency(project.paid_value)}
                </p>
              </div>
            </div>

            {pendingValue > 0 && (
              <div className="flex items-center justify-between rounded-lg bg-warning/10 p-4">
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-warning" />
                  <span className="text-sm font-medium">Pendente</span>
                </div>
                <span className="text-lg font-bold text-warning">
                  {formatCurrency(pendingValue)}
                </span>
              </div>
            )}

            {project.payment_method && (
              <div className="flex items-center gap-3 text-sm">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Forma de pagamento:</span>
                <span>{PAYMENT_METHOD_LABELS[project.payment_method]}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Installments */}
        {project.is_installment && installments && installments.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Parcelas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {installments.map((installment) => (
                  <div
                    key={installment.id}
                    className={`flex items-center justify-between rounded-lg border p-3 ${
                      installment.is_paid ? "border-success/20 bg-success/5" : "border-border"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={installment.is_paid}
                        onCheckedChange={() =>
                          toggleInstallmentPaid(installment.id, installment.is_paid)
                        }
                      />
                      <div>
                        <p className="text-sm font-medium">
                          Parcela {installment.installment_number}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Venc: {formatDate(installment.due_date)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatCurrency(installment.value)}</p>
                      {installment.is_paid && (
                        <p className="text-xs text-success">
                          Pago em {formatDate(installment.paid_date)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <ProjectForm
        open={editFormOpen}
        onOpenChange={setEditFormOpen}
        project={project}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir projeto?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Todas as informações do projeto serão perdidas.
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
