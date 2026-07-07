import { createFileRoute, Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CalendarCheck, Calendar, ClipboardList } from "lucide-react";
import { useAppStore } from "@/lib/store";

export const Route = createFileRoute("/admin/")({
  component: AdminHome,
});

function AdminHome() {
  const session = useAppStore((s) => s.session);
  const requests = useAppStore((s) => s.requests);
  const username = session?.type === "admin" ? session.username : "";

  const minhas = requests.filter(
    (r) => r.status === "em_aberto" && (username === "ADMant" || r.supervisor === username)
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Painel do Administrador</h1>
      <div className="grid md:grid-cols-3 gap-4">
        <Tile to="/admin/programadas" icon={<CalendarCheck className="h-8 w-8 text-primary" />}
          title="Férias Programadas" desc="Lista de férias aprovadas / agendadas." />
        <Tile to="/admin/calendario" icon={<Calendar className="h-8 w-8 text-accent" />}
          title="Dias Disponíveis" desc="Calendário editável da equipe." />
        <Tile to="/admin/solicitacoes" icon={<ClipboardList className="h-8 w-8 text-primary" />}
          title="Férias Solicitadas" desc={`${minhas.length} pendente(s) para você.`} badge={minhas.length} />
      </div>
    </div>
  );
}

function Tile({ to, icon, title, desc, badge }: { to: string; icon: React.ReactNode; title: string; desc: string; badge?: number }) {
  return (
    <Card className="metal-plate p-6 flex flex-col gap-3 hover:border-primary/60 transition relative">
      {badge && badge > 0 ? (
        <span className="absolute top-3 right-3 bg-destructive text-destructive-foreground text-xs px-2 py-0.5 rounded-full">{badge}</span>
      ) : null}
      {icon}
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="text-sm text-muted-foreground flex-1">{desc}</p>
      <Button asChild><Link to={to}>Abrir</Link></Button>
    </Card>
  );
}
