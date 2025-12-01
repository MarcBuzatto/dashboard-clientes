import { MainLayout } from "@/components/layout/MainLayout";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Code2, Database, Shield, Bell } from "lucide-react";

export default function Settings() {
  return (
    <MainLayout>
      <PageHeader
        title="Configurações"
        description="Gerencie as configurações do sistema"
      />

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <Code2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">Sobre o Sistema</CardTitle>
                <CardDescription>DevManager v1.0</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Plataforma de gestão de clientes e projetos para desenvolvedores freelancers.
              Gerencie seus clientes, projetos e finanças em um só lugar.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-success/10 p-2">
                <Database className="h-5 w-5 text-success" />
              </div>
              <div>
                <CardTitle className="text-lg">Banco de Dados</CardTitle>
                <CardDescription>Lovable Cloud</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Seus dados estão seguros na nuvem. O sistema utiliza Lovable Cloud
              para armazenamento e sincronização em tempo real.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-warning/10 p-2">
                <Shield className="h-5 w-5 text-warning" />
              </div>
              <div>
                <CardTitle className="text-lg">Segurança</CardTitle>
                <CardDescription>Proteção de dados</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Todas as informações são criptografadas e protegidas por políticas
              de segurança em nível de linha (RLS).
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-chart-5/10 p-2">
                <Bell className="h-5 w-5 text-chart-5" />
              </div>
              <div>
                <CardTitle className="text-lg">Notificações</CardTitle>
                <CardDescription>Em breve</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Sistema de notificações para pagamentos pendentes e prazos de entrega
              será implementado em breve.
            </p>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
