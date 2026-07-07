// antony — férias programadas com busca e exportação CSV
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useAppStore } from "@/lib/store";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export const Route = createFileRoute("/admin/programadas")({
  component: Programadas,
});

function Programadas() {
  const scheduled = useAppStore((s) => s.scheduled);
  const collaborators = useAppStore((s) => s.collaborators);
  const removeScheduled = useAppStore((s) => s.removeScheduled);
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    const withNames = scheduled.map((s) => {
      const c = collaborators.find((x) => x.id === s.collaboratorId);
      return { ...s, nome: c?.nomeCompleto ?? "—", matricula: c?.matricula ?? "" };
    });
    const term = q.trim().toLowerCase();
    return withNames
      .filter(
        (r) =>
          !term ||
          r.nome.toLowerCase().includes(term) ||
          r.matricula.toLowerCase().includes(term),
      )
      .sort((a, b) => a.dataInicio.localeCompare(b.dataInicio));
  }, [scheduled, collaborators, q]);

  const exportCsv = () => {
    const header = ["Matricula", "Colaborador", "Inicio", "Fim", "Dias", "Tipo", "Origem"];
    const lines = rows.map((r) =>
      [
        r.matricula,
        `"${r.nome.replace(/"/g, '""')}"`,
        r.dataInicio,
        r.dataFim,
        r.dias,
        r.tipo,
        r.origem,
      ].join(","),
    );
    const csv = [header.join(","), ...lines].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ferias-programadas-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exportado.");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Férias Programadas</h1>
        <Button variant="outline" size="sm" onClick={exportCsv} disabled={!rows.length}>
          <Download className="mr-1 h-4 w-4" /> Exportar CSV
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar por nome ou matrícula…"
          className="pl-9"
          aria-label="Buscar férias programadas"
        />
      </div>

      <Card className="metal-plate p-4 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Matrícula</TableHead>
              <TableHead>Colaborador</TableHead>
              <TableHead>Início</TableHead>
              <TableHead>Fim</TableHead>
              <TableHead>Dias</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Origem</TableHead>
              <TableHead className="w-10"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-mono text-xs">{s.matricula}</TableCell>
                <TableCell className="font-medium">{s.nome}</TableCell>
                <TableCell>{format(new Date(s.dataInicio + "T00:00:00"), "dd/MM/yyyy")}</TableCell>
                <TableCell>{format(new Date(s.dataFim + "T00:00:00"), "dd/MM/yyyy")}</TableCell>
                <TableCell>{s.dias}</TableCell>
                <TableCell>{s.tipo}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{s.origem}</TableCell>
                <TableCell>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Remover férias de ${s.nome}`}
                    onClick={() => {
                      removeScheduled(s.id);
                      toast.success("Programação removida.");
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground py-6">
                  Nenhuma férias programada.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
