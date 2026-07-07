import { DayPicker } from "react-day-picker";
import { useAppStore } from "@/lib/store";
import { ptBR } from "date-fns/locale";
import "react-day-picker/style.css";

function eachDay(start: string, end: string): Date[] {
  const out: Date[] = [];
  const s = new Date(start + "T00:00:00");
  const e = new Date(end + "T00:00:00");
  for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
    out.push(new Date(d));
  }
  return out;
}

export function VacationCalendar({
  highlightCollaboratorId,
  onSelectRange,
  selectedRange,
}: {
  highlightCollaboratorId?: string;
  onSelectRange?: (range: { from?: Date; to?: Date } | undefined) => void;
  selectedRange?: { from?: Date; to?: Date };
}) {
  const scheduled = useAppStore((s) => s.scheduled);
  const events = useAppStore((s) => s.events);
  const collaborators = useAppStore((s) => s.collaborators);

  const myDays: Date[] = [];
  const othersDays: Date[] = [];
  for (const sv of scheduled) {
    const days = eachDay(sv.dataInicio, sv.dataFim);
    if (sv.collaboratorId === highlightCollaboratorId) myDays.push(...days);
    else othersDays.push(...days);
  }

  const eventDays: Date[] = [];
  for (const e of events) eventDays.push(...eachDay(e.dataInicio, e.dataFim));

  const modifiers = {
    minhasFerias: myDays,
    outrasFerias: othersDays,
    evento: eventDays,
  };

  const modifiersClassNames = {
    minhasFerias: "bg-primary text-primary-foreground rounded-md font-semibold",
    outrasFerias: "bg-accent/40 text-accent-foreground rounded-md",
    evento: "bg-destructive/40 text-destructive-foreground rounded-md",
  };

  if (onSelectRange) {
    return (
      <DayPicker
        mode="range"
        locale={ptBR}
        numberOfMonths={2}
        selected={selectedRange as any}
        onSelect={onSelectRange as any}
        modifiers={modifiers}
        modifiersClassNames={modifiersClassNames}
        className="text-foreground"
      />
    );
  }
  return (
    <DayPicker
      mode="single"
      locale={ptBR}
      numberOfMonths={2}
      modifiers={modifiers}
      modifiersClassNames={modifiersClassNames}
      className="text-foreground"
    />
  );
}

export function CalendarLegend() {
  return (
    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-3">
      <Legend color="bg-primary" label="Suas férias" />
      <Legend color="bg-accent/60" label="Férias de outros colaboradores" />
      <Legend color="bg-destructive/60" label="Datas importantes / Paradas" />
      <Legend color="border border-border" label="Disponível" />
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

export function collaboratorScheduledInfo(collaboratorId: string) {
  const state = useAppStore.getState();
  return state.scheduled.filter((s) => s.collaboratorId === collaboratorId);
}
