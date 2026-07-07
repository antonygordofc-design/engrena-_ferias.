import { createFileRoute } from "@tanstack/react-router";
import { useAppStore, findShiftConflict } from "@/lib/store";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, Clock, CalendarClock, CalendarRange, CalendarX } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";

// antony — visão de tempo de férias do colaborador
export const Route = createFileRoute("/colaborador/tempo")({
  component: Tempo,
});

function Tempo() {
  const session = useAppStore((s) => s.session);
  const collaborators = useAppStore((s) => s.collaborators);
  const allScheduled = useAppStore((s) => s.scheduled);
  const collab =
    session?.type === "colaborador"
      ? collaborators.find((c) => c.id === session.collaboratorId)
      : undefined;
  const scheduled = collab ? allScheduled.filter((x) => x.collaboratorId === collab.id) : [];

  if (!collab) return null;


  const conflicts = scheduled
    .map((sv) => findShiftConflict(collab.id, sv.dataInicio, sv.dataFim))
    .filter(Boolean);

  const fmt = (iso: string | null) =>
    iso ? format(new Date(iso + "T00:00:00"), "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : "—";

  const toDate = (iso: string | null) => (iso ? new Date(iso + "T00:00:00") : undefined);

  const modifiers: Record<string, Date[]> = {
    aquisitivoIni: collab.periodoAquisitivoInicio ? [toDate(collab.periodoAquisitivoInicio)!] : [],
    aquisitivoFim: collab.periodoAquisitivoTermino ? [toDate(collab.periodoAquisitivoTermino)!] : [],
    terminoConcessao: collab.dataTerminoConcessao ? [toDate(collab.dataTerminoConcessao)!] : [],
    limiteSaida: collab.limiteSaida ? [toDate(collab.limiteSaida)!] : [],
  };

  const modifiersClassNames = {
    aquisitivoIni: "bg-accent text-accent-foreground rounded-md font-bold",
    aquisitivoFim: "bg-accent/70 text-accent-foreground rounded-md font-bold",
    terminoConcessao: "bg-destructive text-destructive-foreground rounded-md font-bold",
    limiteSaida: "bg-primary text-primary-foreground rounded-md font-bold",
  };

  const defaultMonth = toDate(collab.periodoAquisitivoInicio) ?? new Date();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Tempo de Férias Disponível</h1>

      <Card className="metal-plate p-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Info icon={<Clock />} label="Início Período Aquisitivo" value={fmt(collab.periodoAquisitivoInicio)} />
        <Info icon={<CalendarRange />} label="Término Período Aquisitivo" value={fmt(collab.periodoAquisitivoTermino)} />
        <Info icon={<CalendarClock />} label="Data Término de Concessão" value={fmt(collab.dataTerminoConcessao)} />
        <Info icon={<CalendarX />} label="Limite para Saída" value={fmt(collab.limiteSaida)} />
      </Card>

      <Card className="metal-plate p-6">
        <h2 className="text-xl font-bold mb-1">Saldo</h2>
        <p className="text-sm text-muted-foreground mb-3">
          Você tem <span className="text-primary font-bold">{collab.diasDisponiveis} dias</span> de férias disponíveis.
        </p>
      </Card>

      <Card className="metal-plate p-6">
        <h2 className="text-xl font-bold mb-3">Calendário dos seus períodos</h2>
        <DayPicker
          mode="single"
          locale={ptBR}
          numberOfMonths={2}
          defaultMonth={defaultMonth}
          modifiers={modifiers}
          modifiersClassNames={modifiersClassNames}
          className="text-foreground"
        />
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-4">
          <Legend color="bg-accent" label="Início Aquisitivo" />
          <Legend color="bg-accent/70" label="Término Aquisitivo" />
          <Legend color="bg-destructive" label="Término de Concessão" />
          <Legend color="bg-primary" label="Limite para Saída" />
        </div>
      </Card>

      {!collab.turno && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Turno não cadastrado</AlertTitle>
          <AlertDescription>
            Seu turno ainda não está cadastrado pelo administrador. O alerta de conflito por turno
            ficará indisponível até que isso seja feito.
          </AlertDescription>
        </Alert>
      )}

      {conflicts.length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Conflito de turno detectado</AlertTitle>
          <AlertDescription>
            {conflicts.map((c, i) => (
              <div key={i}>
                Já há um colaborador do seu turno ({c!.collaborator.nomeCompleto}) com férias de{" "}
                {fmt(c!.scheduled.dataInicio)} a {fmt(c!.scheduled.dataFim)}.
              </div>
            ))}
          </AlertDescription>
        </Alert>
      )}

      <Card className="metal-plate p-6">
        <h2 className="text-xl font-bold mb-3">Suas férias programadas</h2>
        {scheduled.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma programação ainda.</p>
        ) : (
          <ul className="space-y-2">
            {scheduled.map((s) => (
              <li key={s.id} className="border border-border rounded-md p-3 flex justify-between items-center text-sm">
                <span>{fmt(s.dataInicio)} → {fmt(s.dataFim)}</span>
                <span className="text-primary font-semibold">{s.dias} dias · {s.tipo}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider">
        <span className="text-primary">{icon}</span>{label}
      </div>
      <div className="text-base font-semibold">{value}</div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={`inline-block h-3 w-3 rounded ${color}`} />
      {label}
    </div>
  );
}
