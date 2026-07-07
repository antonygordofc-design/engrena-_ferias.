import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useAppStore, findShiftConflict } from "@/lib/store";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import type { Supervisor } from "@/lib/types";

export const Route = createFileRoute("/colaborador/solicitar")({
  component: Solicitar,
});

function diffDays(a: string, b: string) {
  if (!a || !b) return 0;
  const d1 = new Date(a + "T00:00:00");
  const d2 = new Date(b + "T00:00:00");
  return Math.max(0, Math.floor((d2.getTime() - d1.getTime()) / 86400000) + 1);
}

function Solicitar() {
  const navigate = useNavigate();
  const session = useAppStore((s) => s.session);
  const id = session?.type === "colaborador" ? session.collaboratorId : "";
  const createRequest = useAppStore((s) => s.createRequest);

  const [inicio, setInicio] = useState("");
  const [fim, setFim] = useState("");
  const [dias, setDias] = useState<number>(0);
  const [obs, setObs] = useState("");
  const [sup, setSup] = useState<Supervisor>("Adilson");

  const calcDias = useMemo(() => diffDays(inicio, fim), [inicio, fim]);

  const conflict = useMemo(() => {
    if (!id || !inicio || !fim) return null;
    return findShiftConflict(id, inicio, fim);
  }, [id, inicio, fim]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inicio || !fim) {
      toast.error("Informe as datas.");
      return;
    }
    if (inicio > fim) {
      toast.error("A data de início precisa ser anterior à data de fim.");
      return;
    }
    const d = dias || calcDias;
    createRequest({
      collaboratorId: id,
      dataInicio: inicio,
      dataFim: fim,
      dias: d,
      observacoes: obs,
      supervisor: sup,
    });
    toast.success("Solicitação enviada!", {
      description: `Status: em aberto · aguardando aprovação de ${sup}.`,
    });
    navigate({ to: "/colaborador" });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Solicitar Férias</h1>

      {conflict && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Conflito de turno</AlertTitle>
          <AlertDescription>
            Já há um colaborador do seu turno ({conflict.collaborator.nomeCompleto}) com férias
            entre {conflict.scheduled.dataInicio} e {conflict.scheduled.dataFim}.
            Recomendamos escolher outro período.
          </AlertDescription>
        </Alert>
      )}

      <Card className="metal-plate p-6">
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="ini">Data de início</Label>
              <Input id="ini" type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="fim">Data de fim</Label>
              <Input id="fim" type="date" value={fim} onChange={(e) => setFim(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="d">Quantidade de dias</Label>
              <Input
                id="d"
                type="number"
                min={1}
                value={dias || calcDias || ""}
                onChange={(e) => setDias(Number(e.target.value))}
              />
              <p className="text-xs text-muted-foreground mt-1">Calculado: {calcDias} dias</p>
            </div>
            <div>
              <Label>Supervisor responsável</Label>
              <Select value={sup} onValueChange={(v) => setSup(v as Supervisor)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Adilson">Adilson</SelectItem>
                  <SelectItem value="Junio">Junio</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="obs">Observações</Label>
            <Textarea id="obs" value={obs} onChange={(e) => setObs(e.target.value)} rows={3} />
          </div>
          <Button type="submit" className="w-full">Solicitar</Button>
        </form>
      </Card>
    </div>
  );
}
