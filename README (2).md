import { createFileRoute, Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Calendar, FilePlus, History } from "lucide-react";

// antony — home do colaborador
export const Route = createFileRoute("/colaborador/")({
  component: ColaboradorHome,
});

function ColaboradorHome() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">O que você quer fazer?</h1>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Tile to="/colaborador/tempo" icon={<Clock className="h-8 w-8 text-primary" />}
          title="Tempo de Férias Disponível"
          desc="Período aquisitivo, concessão e limite para saída." />
        <Tile to="/colaborador/dias" icon={<Calendar className="h-8 w-8 text-accent" />}
          title="Dias Disponíveis"
          desc="Calendário com dias livres e ocupados." />
        <Tile to="/colaborador/solicitar" icon={<FilePlus className="h-8 w-8 text-primary" />}
          title="Solicitar Férias"
          desc="Envie sua solicitação para o supervisor." />
        <Tile to="/colaborador/historico" icon={<History className="h-8 w-8 text-accent" />}
          title="Histórico de Solicitações"
          desc="Veja todas as suas solicitações enviadas." />
      </div>
    </div>
  );
}

function Tile({ to, icon, title, desc }: { to: string; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <Card className="metal-plate p-6 flex flex-col gap-3 hover:border-primary/60 transition">
      {icon}
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="text-sm text-muted-foreground flex-1">{desc}</p>
      <Button asChild><Link to={to}>Abrir</Link></Button>
    </Card>
  );
}
