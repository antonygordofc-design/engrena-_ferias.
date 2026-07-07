// antony — manutenção: importação de férias, importação de solicitações vindas por e-mail e cadastro.
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAppStore } from "@/lib/store";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { Mail, Trash2 } from "lucide-react";
import type { Supervisor, Turno } from "@/lib/types";

export const Route = createFileRoute("/admin/manutencao")({
  component: Manutencao,
});

function Manutencao() {
  const session = useAppStore((s) => s.session);
  if (session?.type !== "admin" || session.username !== "ADMant") {
    return <Navigate to="/admin" />;
  }

  const importVacations = useAppStore((s) => s.importVacations);
  const collaborators = useAppStore((s) => s.collaborators);
  const updateCollaborator = useAppStore((s) => s.updateCollaborator);
  const upsertCollaborator = useAppStore((s) => s.upsertCollaborator);
  const createRequest = useAppStore((s) => s.createRequest);
  const resetAll = useAppStore((s) => s.resetAll);

  const [preview, setPreview] = useState<Array<{ nome: string; inicio: string; dias: number; abono?: number; tipo?: any }>>([]);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const buf = await f.arrayBuffer();
    const wb = XLSX.read(buf, { type: "array", cellDates: true });
    const ws = wb.Sheets[wb.SheetNames[0]];
    const json = XLSX.utils.sheet_to_json<any>(ws, { defval: "" });
    const mapped = json.map((row) => {
      const get = (...keys: string[]) => {
        for (const k of keys) {
          for (const real of Object.keys(row)) {
            if (real.toLowerCase().trim() === k.toLowerCase()) return row[real];
          }
        }
        return "";
      };
      const inicioRaw = get("Início das Férias", "Inicio das Ferias", "Início", "Data Início", "Inicio");
      let inicio = "";
      if (inicioRaw instanceof Date) {
        inicio = inicioRaw.toISOString().slice(0, 10);
      } else if (typeof inicioRaw === "string" && inicioRaw.includes("/")) {
        const [d, m, y] = inicioRaw.split("/");
        inicio = `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
      } else if (typeof inicioRaw === "string") {
        inicio = inicioRaw;
      }
      return {
        nome: String(get("Colaborador", "Nome", "Funcionário")).trim(),
        inicio,
        dias: Number(get("Dias de Férias", "Dias", "Dias de Ferias")) || 0,
        abono: Number(get("Dias de Abono", "Abono")) || 0,
        tipo: (String(get("Tipo", "Individual/Coletiva")) || "Individual") as any,
      };
    }).filter((r) => r.nome && r.inicio && r.dias);
    setPreview(mapped);
    toast.message(`${mapped.length} linhas carregadas. Confira e confirme.`);
  };

  const confirm = () => {
    const r = importVacations(preview);
    toast.success(`Importação concluída: ${r.added} férias, ${r.createdCollaborators} novos colaboradores.`);
    setPreview([]);
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Manutenção do Sistema</h1>

      <Card className="metal-plate p-6 space-y-4">
        <h2 className="text-xl font-bold">Importar planilha de férias</h2>
        <p className="text-sm text-muted-foreground">
          Formato esperado (cabeçalhos): <b>Colaborador, Início das Férias, Dias de Férias, Dias de Abono, Tipo</b>. Aceita .xlsx e .csv.
        </p>
        <Input type="file" accept=".xlsx,.xls,.csv" onChange={onFile} />
        {preview.length > 0 && (
          <>
            <div className="max-h-64 overflow-y-auto border border-border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Colaborador</TableHead><TableHead>Início</TableHead><TableHead>Dias</TableHead><TableHead>Tipo</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {preview.map((p, i) => (
                    <TableRow key={i}>
                      <TableCell>{p.nome}</TableCell>
                      <TableCell>{p.inicio}</TableCell>
                      <TableCell>{p.dias}</TableCell>
                      <TableCell>{p.tipo}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <Button onClick={confirm} className="w-full">Confirmar importação ({preview.length})</Button>
          </>
        )}
      </Card>

      <EmailRequestsImporter
        collaborators={collaborators}
        onCreateRequest={(req: Parameters<typeof createRequest>[0]) => createRequest(req)}
      />




      <Card className="metal-plate p-6 space-y-4">
        <h2 className="text-xl font-bold">Gerenciar colaboradores</h2>
        <CollabForm onCreate={upsertCollaborator} />
        <div className="max-h-[420px] overflow-y-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Matrícula</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>Turno</TableHead>
                <TableHead>Supervisor</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {collaborators.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>{c.matricula}</TableCell>
                  <TableCell>{c.nomeCompleto}</TableCell>
                  <TableCell>
                    <Select value={c.turno ?? ""} onValueChange={(v) => updateCollaborator(c.id, { turno: (v || null) as Turno })}>
                      <SelectTrigger className="h-8 w-24"><SelectValue placeholder="—" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1º</SelectItem>
                        <SelectItem value="2">2º</SelectItem>
                        <SelectItem value="3">3º</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Select value={c.supervisor ?? ""} onValueChange={(v) => updateCollaborator(c.id, { supervisor: (v || null) as Supervisor | null })}>
                      <SelectTrigger className="h-8 w-32"><SelectValue placeholder="—" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Adilson">Adilson</SelectItem>
                        <SelectItem value="Junio">Junio</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Card className="metal-plate p-6 space-y-3">
        <h2 className="text-xl font-bold text-destructive">Zona de risco</h2>
        <p className="text-sm text-muted-foreground">Recriar a base com os dados iniciais (apaga tudo).</p>
        <Button variant="destructive" onClick={() => { resetAll(); toast.success("Base recriada."); }}>
          Resetar base
        </Button>
      </Card>
    </div>
  );
}

function CollabForm({ onCreate }: { onCreate: (c: any) => any }) {
  const [mat, setMat] = useState("");
  const [nome, setNome] = useState("");
  const [cpf, setCpf] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mat || !nome) return;
    onCreate({ matricula: mat, nomeCompleto: nome, cpf: cpf || "000.000.000-00" });
    toast.success("Colaborador cadastrado.");
    setMat(""); setNome(""); setCpf("");
  };
  return (
    <form onSubmit={submit} className="grid sm:grid-cols-4 gap-2 items-end">
      <div><Label>Matrícula</Label><Input value={mat} onChange={(e) => setMat(e.target.value)} /></div>
      <div><Label>Nome completo</Label><Input value={nome} onChange={(e) => setNome(e.target.value)} /></div>
      <div><Label>CPF</Label><Input value={cpf} onChange={(e) => setCpf(e.target.value)} /></div>
      <Button type="submit">Adicionar</Button>
    </form>
  );
}

// antony — importa solicitações vindas por e-mail (planilha ou imagens do documento).
interface EmailRow {
  nome: string;
  matricula?: string;
  inicio: string; // ISO
  fim: string; // ISO
  dias: number;
  supervisor: Supervisor;
  observacoes: string;
}

function parseDateFlexible(raw: any): string {
  if (!raw) return "";
  if (raw instanceof Date) return raw.toISOString().slice(0, 10);
  const s = String(raw).trim();
  if (s.includes("/")) {
    const [d, m, y] = s.split("/");
    if (d && m && y) return `${y.padStart(4, "20")}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  return s.slice(0, 10);
}
function daysBetween(a: string, b: string) {
  const d1 = new Date(a + "T00:00:00");
  const d2 = new Date(b + "T00:00:00");
  return Math.round((d2.getTime() - d1.getTime()) / 86400000) + 1;
}
function addDays(iso: string, n: number) {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function EmailRequestsImporter({
  collaborators,
  onCreateRequest,
}: {
  collaborators: ReturnType<typeof useAppStore.getState>["collaborators"];
  onCreateRequest: (r: {
    collaboratorId: string;
    dataInicio: string;
    dataFim: string;
    dias: number;
    observacoes: string;
    supervisor: Supervisor;
  }) => void;
}) {
  const [rows, setRows] = useState<EmailRow[]>([]);
  const [images, setImages] = useState<{ name: string; url: string }[]>([]);
  const [manual, setManual] = useState({
    identificador: "",
    inicio: "",
    fim: "",
    supervisor: "Adilson" as Supervisor,
    observacoes: "",
  });

  const findCollab = (identificador: string) => {
    const s = identificador.trim().toLowerCase();
    if (!s) return undefined;
    return collaborators.find(
      (c) =>
        c.matricula.toLowerCase() === s ||
        c.nomeCompleto.toLowerCase() === s ||
        c.nomeCompleto.toLowerCase().includes(s),
    );
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    const imgs: { name: string; url: string }[] = [];
    const sheetRows: EmailRow[] = [];
    for (const f of files) {
      if (f.type.startsWith("image/")) {
        const url = await new Promise<string>((resolve) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result));
          r.readAsDataURL(f);
        });
        imgs.push({ name: f.name, url });
        continue;
      }
      const buf = await f.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array", cellDates: true });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json<any>(ws, { defval: "" });
      for (const row of json) {
        const get = (...keys: string[]) => {
          for (const k of keys) {
            for (const real of Object.keys(row)) {
              if (real.toLowerCase().trim() === k.toLowerCase()) return row[real];
            }
          }
          return "";
        };
        const nome = String(get("Colaborador", "Nome", "Solicitante", "Funcionário")).trim();
        const matricula = String(get("Matrícula", "Matricula") ?? "").trim();
        const inicio = parseDateFlexible(get("Início", "Inicio", "Data Início", "Data Inicio"));
        let fim = parseDateFlexible(get("Fim", "Término", "Termino", "Data Fim"));
        let dias = Number(get("Dias", "Dias de Férias", "Dias de Ferias")) || 0;
        if (!fim && inicio && dias) fim = addDays(inicio, dias - 1);
        if (!dias && inicio && fim) dias = daysBetween(inicio, fim);
        const supRaw = String(get("Supervisor")).trim();
        const supervisor: Supervisor = supRaw.toLowerCase().startsWith("jun") ? "Junio" : "Adilson";
        const observacoes = String(get("Observações", "Observacoes", "Obs") ?? "").trim();
        if (!nome && !matricula) continue;
        if (!inicio || !dias) continue;
        sheetRows.push({ nome, matricula, inicio, fim, dias, supervisor, observacoes });
      }
    }
    if (imgs.length) setImages((s) => [...s, ...imgs]);
    if (sheetRows.length) setRows((s) => [...s, ...sheetRows]);
    toast.message(
      `${sheetRows.length} linhas de planilha, ${imgs.length} imagem(ns) carregada(s).`,
    );
    e.target.value = "";
  };

  const confirmSheet = () => {
    let ok = 0;
    let missing: string[] = [];
    for (const r of rows) {
      const col = findCollab(r.matricula || "") || findCollab(r.nome);
      if (!col) {
        missing.push(r.nome || r.matricula || "?");
        continue;
      }
      onCreateRequest({
        collaboratorId: col.id,
        dataInicio: r.inicio,
        dataFim: r.fim,
        dias: r.dias,
        observacoes: r.observacoes ? `[e-mail] ${r.observacoes}` : "[e-mail] importado de solicitação por e-mail",
        supervisor: r.supervisor,
      });
      ok++;
    }
    toast.success(`${ok} solicitação(ões) criada(s).${missing.length ? ` Não encontrados: ${missing.join(", ")}` : ""}`);
    setRows([]);
  };

  const confirmManual = () => {
    const col = findCollab(manual.identificador);
    if (!col) return toast.error("Colaborador não encontrado.");
    if (!manual.inicio || !manual.fim) return toast.error("Preencha as datas.");
    const dias = daysBetween(manual.inicio, manual.fim);
    if (dias <= 0) return toast.error("Data fim deve ser após a data início.");
    onCreateRequest({
      collaboratorId: col.id,
      dataInicio: manual.inicio,
      dataFim: manual.fim,
      dias,
      observacoes: manual.observacoes
        ? `[e-mail/imagem] ${manual.observacoes}`
        : "[e-mail/imagem] solicitação registrada manualmente a partir de documento",
      supervisor: manual.supervisor,
    });
    toast.success("Solicitação criada.");
    setManual({ identificador: "", inicio: "", fim: "", supervisor: "Adilson", observacoes: "" });
  };

  return (
    <Card className="metal-plate p-6 space-y-4">
      <div className="flex items-center gap-2">
        <Mail className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold">Solicitações recebidas por e-mail</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Envie uma <b>planilha</b> (.xlsx/.csv) com as solicitações e/ou <b>imagens</b> do documento
        recebido por e-mail. As linhas da planilha viram solicitações em aberto automaticamente.
        Para imagens, registre a solicitação manualmente usando o formulário abaixo.
      </p>
      <p className="text-xs text-muted-foreground">
        Cabeçalhos aceitos: <b>Colaborador, Matrícula, Início, Fim (ou Dias), Supervisor, Observações</b>.
      </p>
      <Input type="file" accept=".xlsx,.xls,.csv,image/*" multiple onChange={onFile} />

      {rows.length > 0 && (
        <>
          <div className="max-h-64 overflow-y-auto border border-border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Colaborador</TableHead>
                  <TableHead>Início</TableHead>
                  <TableHead>Fim</TableHead>
                  <TableHead>Dias</TableHead>
                  <TableHead>Supervisor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r, i) => (
                  <TableRow key={i}>
                    <TableCell>{r.nome || r.matricula}</TableCell>
                    <TableCell>{r.inicio}</TableCell>
                    <TableCell>{r.fim}</TableCell>
                    <TableCell>{r.dias}</TableCell>
                    <TableCell>{r.supervisor}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="flex gap-2">
            <Button onClick={confirmSheet} className="flex-1">
              Criar {rows.length} solicitação(ões)
            </Button>
            <Button variant="outline" onClick={() => setRows([])}>Limpar</Button>
          </div>
        </>
      )}

      {images.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-sm">Imagens anexadas ({images.length})</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {images.map((img, i) => (
              <div key={i} className="relative group">
                <img
                  src={img.url}
                  alt={img.name}
                  className="w-full h-40 object-cover rounded-md border border-border"
                />
                <button
                  type="button"
                  onClick={() => setImages((s) => s.filter((_, j) => j !== i))}
                  className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded p-1 opacity-0 group-hover:opacity-100 transition"
                  aria-label="Remover imagem"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
                <p className="text-[10px] text-muted-foreground truncate mt-1">{img.name}</p>
              </div>
            ))}
          </div>
          <div className="rounded-md border border-border p-4 space-y-3 bg-card/50">
            <h4 className="font-semibold text-sm">Registrar solicitação a partir da imagem</h4>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <Label>Matrícula ou nome</Label>
                <Input
                  value={manual.identificador}
                  onChange={(e) => setManual({ ...manual, identificador: e.target.value })}
                  placeholder="Ex.: 1234 ou João Silva"
                />
              </div>
              <div>
                <Label>Supervisor</Label>
                <Select
                  value={manual.supervisor}
                  onValueChange={(v) => setManual({ ...manual, supervisor: v as Supervisor })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Adilson">Adilson</SelectItem>
                    <SelectItem value="Junio">Junio</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Início</Label>
                <Input type="date" value={manual.inicio} onChange={(e) => setManual({ ...manual, inicio: e.target.value })} />
              </div>
              <div>
                <Label>Fim</Label>
                <Input type="date" value={manual.fim} onChange={(e) => setManual({ ...manual, fim: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <Label>Observações</Label>
                <Textarea
                  value={manual.observacoes}
                  onChange={(e) => setManual({ ...manual, observacoes: e.target.value })}
                  placeholder="Ex.: solicitação enviada por e-mail em 12/03"
                />
              </div>
            </div>
            <Button onClick={confirmManual} className="w-full">Criar solicitação</Button>
          </div>
        </div>
      )}
    </Card>
  );
}

