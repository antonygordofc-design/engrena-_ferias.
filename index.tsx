import { createFileRoute } from "@tanstack/react-router";
import { useAppStore } from "@/lib/store";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

// antony — histórico de solicitações de férias do colaborador
export const Route = createFileRoute("/colaborador/historico")({
  component: Historico,
});

function Historico() {
  const session = useAppStore((s) => s.session);
  const allRequests = useAppStore((s) => s.requests);
  const requests =
    session?.type === "colaborador"
      ? allRequests
          .filter((r) => r.collaboratorId === session.collaboratorId)
          .slice()
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      : [];


  const fmtDate = (iso: string) =>
    format(new Date(iso + "T00:00:00"), "dd/MM/yyyy", { locale: ptBR });
  const fmtTs = (iso: string) => format(new Date(iso), "dd/MM/yyyy HH:mm", { locale: ptBR });

  const badge = (status: string) => {
    if (status === "aprovada") return <Badge className="bg-primary">Aprovada</Badge>;
    if (status === "rejeitada") return <Badge variant="destructive">Rejeitada</Badge>;
    return <Badge variant="secondary">Em aberto</Badge>;
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Histórico de Solicitações</h1>
      <Card className="metal-plate p-6">
        {requests.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Você ainda não enviou nenhuma solicitação de férias.
          </p>
        ) : (
          <ul className="space-y-3">
            {requests.map((r) => (
              <li
                key={r.id}
                className="border border-border rounded-md p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
              >
                <div>
                  <div className="font-semibold">
                    {fmtDate(r.dataInicio)} → {fmtDate(r.dataFim)} · {r.dias} dias
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Enviada em {fmtTs(r.createdAt)} · Supervisor: {r.supervisor}
                    {r.decidedAt && <> · Decidida em {fmtTs(r.decidedAt)}</>}
                  </div>
                  {r.observacoes && (
                    <div className="text-xs mt-1 italic text-muted-foreground">"{r.observacoes}"</div>
                  )}
                </div>
                <div>{badge(r.status)}</div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
