import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { CalendarLegend, VacationCalendar } from "@/components/VacationCalendar";
import { useAppStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

export const Route = createFileRoute("/admin/calendario")({
  component: AdminCalendario,
});

function AdminCalendario() {
  const events = useAppStore((s) => s.events);
  const addEvent = useAppStore((s) => s.addEvent);
  const removeEvent = useAppStore((s) => s.removeEvent);
  const [titulo, setTitulo] = useState("");
  const [desc, setDesc] = useState("");
  const [ini, setIni] = useState("");
  const [fim, setFim] = useState("");
  const [tipo, setTipo] = useState<"parada_manutencao" | "importante">("parada_manutencao");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo || !ini || !fim) {
      toast.error("Preencha título e datas.");
      return;
    }
    addEvent({ titulo, descricao: desc, dataInicio: ini, dataFim: fim, tipo });
    setTitulo(""); setDesc(""); setIni(""); setFim("");
    toast.success("Data importante adicionada!");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Calendário</h1>
      <Card className="metal-plate p-6">
        <VacationCalendar />
        <CalendarLegend />
      </Card>

      <Card className="metal-plate p-6">
        <h2 className="text-xl font-bold mb-4">Adicionar data importante</h2>
        <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3">
          <div><Label>Título</Label><Input value={titulo} onChange={(e) => setTitulo(e.target.value)} /></div>
          <div>
            <Label>Tipo</Label>
            <Select value={tipo} onValueChange={(v) => setTipo(v as any)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="parada_manutencao">Parada de Manutenção</SelectItem>
                <SelectItem value="importante">Data importante</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div><Label>Início</Label><Input type="date" value={ini} onChange={(e) => setIni(e.target.value)} /></div>
          <div><Label>Fim</Label><Input type="date" value={fim} onChange={(e) => setFim(e.target.value)} /></div>
          <div className="sm:col-span-2"><Label>Descrição</Label><Input value={desc} onChange={(e) => setDesc(e.target.value)} /></div>
          <div className="sm:col-span-2"><Button type="submit" className="w-full">Adicionar</Button></div>
        </form>
      </Card>

      <Card className="metal-plate p-6">
        <h2 className="text-xl font-bold mb-3">Datas cadastradas</h2>
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma.</p>
        ) : (
          <ul className="space-y-2">
            {events.map((e) => (
              <li key={e.id} className="flex justify-between border border-border rounded-md p-3 text-sm">
                <div>
                  <div className="font-semibold">{e.titulo}</div>
                  <div className="text-muted-foreground text-xs">{e.dataInicio} → {e.dataFim} · {e.tipo}</div>
                </div>
                <Button size="sm" variant="ghost" onClick={() => { removeEvent(e.id); toast.success("Removido."); }}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
