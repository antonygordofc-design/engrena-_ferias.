import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AdminUser,
  CalendarEvent,
  Collaborator,
  ScheduledVacation,
  Session,
  Supervisor,
  Turno,
  VacationRequest,
} from "./types";
import { buildSeed } from "./seed";

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

interface AppState {
  collaborators: Collaborator[];
  scheduled: ScheduledVacation[];
  requests: VacationRequest[];
  events: CalendarEvent[];
  admins: AdminUser[];
  session: Session;
  seeded: boolean;

  // session
  loginColaborador: (matricula: string, nome: string, cpf: string) => { ok: true; id: string } | { ok: false; error: string };
  loginAdmin: (username: string, password: string) => { ok: true } | { ok: false; error: string };
  logout: () => void;
  changeAdminPassword: (username: string, newPassword: string) => void;

  // collaborators
  upsertCollaborator: (c: Partial<Collaborator> & { matricula: string; nomeCompleto: string; cpf: string }) => Collaborator;
  updateCollaborator: (id: string, patch: Partial<Collaborator>) => void;

  // requests
  createRequest: (r: Omit<VacationRequest, "id" | "status" | "createdAt" | "seen">) => VacationRequest;
  decideRequest: (id: string, status: "aprovada" | "rejeitada") => void;
  markRequestSeen: (id: string) => void;

  // scheduled
  addScheduled: (s: Omit<ScheduledVacation, "id">) => void;
  removeScheduled: (id: string) => void;

  // events
  addEvent: (e: Omit<CalendarEvent, "id">) => void;
  removeEvent: (id: string) => void;

  // import
  importVacations: (
    rows: Array<{ nome: string; inicio: string; dias: number; abono?: number; tipo?: "Individual" | "Coletiva" }>
  ) => { added: number; createdCollaborators: number };

  // helpers
  getCollaborator: (id: string) => Collaborator | undefined;
  resetAll: () => void;
}

const initialAdmins: AdminUser[] = [
  { username: "Adilson", password: "@adimin@", mustChange: true },
  { username: "Junio", password: "@adimin@", mustChange: true },
  { username: "ADMant", password: "ADMant", mustChange: false },
];

function normalizeName(s: string) {
  return s.trim().toUpperCase().replace(/\s+/g, " ");
}

function buildInitial() {
  const { collaborators, scheduled } = buildSeed();
  return {
    collaborators,
    scheduled,
    requests: [] as VacationRequest[],
    events: [] as CalendarEvent[],
    admins: initialAdmins,
    session: null as Session,
    seeded: true,
  };
}

function ddmmyyyyToIso(s: string): string {
  const [d, m, y] = s.split("/");
  return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
}
function addDaysIso(iso: string, n: number) {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...buildInitial(),

      loginColaborador: (matricula, nome, _cpf) => {
        // antony / segurança: login simplificado — basta matrícula OU nome completo cadastrado.
        const m = matricula.trim();
        const n = normalizeName(nome);
        if (!m && !n) return { ok: false, error: "Informe a matrícula ou o nome completo." };

        const list = get().collaborators;
        let found = list.find((x) => {
          const byMat = m ? x.matricula === m : false;
          const byNome = n ? normalizeName(x.nomeCompleto) === n : false;
          if (m && n) return byMat && byNome;
          return byMat || byNome;
        });
        if (!found) return { ok: false, error: "Colaborador não encontrado no cadastro." };
        set({ session: { type: "colaborador", collaboratorId: found.id } });
        return { ok: true, id: found.id };
      },

      loginAdmin: (username, password) => {
        const u = get().admins.find((a) => a.username.toLowerCase() === username.trim().toLowerCase());
        if (!u) return { ok: false, error: "Usuário não encontrado." };
        if (u.password !== password) return { ok: false, error: "Senha incorreta." };
        set({ session: { type: "admin", username: u.username } });
        return { ok: true };
      },

      logout: () => set({ session: null }),

      changeAdminPassword: (username, newPassword) =>
        set((s) => ({
          admins: s.admins.map((a) =>
            a.username === username ? { ...a, password: newPassword, mustChange: false } : a
          ),
        })),

      upsertCollaborator: (c) => {
        const existing = get().collaborators.find((x) => x.matricula === c.matricula);
        if (existing) {
          get().updateCollaborator(existing.id, c);
          return get().collaborators.find((x) => x.id === existing.id)!;
        }
        const today = new Date().toISOString().slice(0, 10);
        const novo: Collaborator = {
          id: uid(),
          matricula: c.matricula,
          nomeCompleto: c.nomeCompleto,
          cpf: c.cpf,
          turno: c.turno ?? null,
          supervisor: c.supervisor ?? null,
          diasDisponiveis: c.diasDisponiveis ?? 30,
          diasAbono: c.diasAbono ?? 0,
          periodoAquisitivoInicio: c.periodoAquisitivoInicio ?? today,
          periodoAquisitivoTermino: c.periodoAquisitivoTermino ?? null,
          dataTerminoConcessao: c.dataTerminoConcessao ?? addDaysIso(today, 365),
          periodoVencimento: c.periodoVencimento ?? addDaysIso(today, 365),
          limiteSaida: c.limiteSaida ?? null,
        };
        set((s) => ({ collaborators: [...s.collaborators, novo] }));
        return novo;
      },

      updateCollaborator: (id, patch) =>
        set((s) => ({
          collaborators: s.collaborators.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        })),

      createRequest: (r) => {
        const req: VacationRequest = {
          ...r,
          id: uid(),
          status: "em_aberto",
          createdAt: new Date().toISOString(),
          seen: false,
        };
        set((s) => ({ requests: [...s.requests, req] }));
        return req;
      },

      decideRequest: (id, status) => {
        const req = get().requests.find((r) => r.id === id);
        if (!req) return;
        set((s) => ({
          requests: s.requests.map((r) =>
            r.id === id ? { ...r, status, decidedAt: new Date().toISOString(), seen: false } : r
          ),
        }));
        if (status === "aprovada") {
          get().addScheduled({
            collaboratorId: req.collaboratorId,
            dataInicio: req.dataInicio,
            dataFim: req.dataFim,
            dias: req.dias,
            tipo: "Individual",
            origem: "aprovado",
          });
        }
      },

      markRequestSeen: (id) =>
        set((s) => ({ requests: s.requests.map((r) => (r.id === id ? { ...r, seen: true } : r)) })),

      addScheduled: (sv) => set((s) => ({ scheduled: [...s.scheduled, { ...sv, id: uid() }] })),
      removeScheduled: (id) => set((s) => ({ scheduled: s.scheduled.filter((x) => x.id !== id) })),

      addEvent: (e) => set((s) => ({ events: [...s.events, { ...e, id: uid() }] })),
      removeEvent: (id) => set((s) => ({ events: s.events.filter((x) => x.id !== id) })),

      importVacations: (rows) => {
        let added = 0;
        let createdCollaborators = 0;
        let mat = 2000 + get().collaborators.length;
        for (const row of rows) {
          if (!row.nome || !row.inicio || !row.dias) continue;
          const nomeNorm = normalizeName(row.nome);
          let col = get().collaborators.find((c) => normalizeName(c.nomeCompleto) === nomeNorm);
          if (!col) {
            col = get().upsertCollaborator({
              matricula: String(mat++),
              nomeCompleto: row.nome.trim(),
              cpf: "000.000.000-00",
              diasDisponiveis: row.dias + (row.abono ?? 0),
              diasAbono: row.abono ?? 0,
            });
            createdCollaborators++;
          }
          let inicioIso = row.inicio;
          if (inicioIso.includes("/")) inicioIso = ddmmyyyyToIso(inicioIso);
          get().addScheduled({
            collaboratorId: col.id,
            dataInicio: inicioIso,
            dataFim: addDaysIso(inicioIso, row.dias - 1),
            dias: row.dias,
            tipo: row.tipo ?? "Individual",
            origem: "importado",
          });
          added++;
        }
        return { added, createdCollaborators };
      },

      getCollaborator: (id) => get().collaborators.find((c) => c.id === id),

      resetAll: () => set(buildInitial()),
    }),
    {
      // antony / segurança: bump esta versão sempre que a seed/admins mudar para forçar reset no navegador.
      name: "engrenaferias-v3",
      version: 3,
      migrate: () => buildInitial() as unknown as AppState,
      onRehydrateStorage: () => (state) => {
        if (!state || !state.seeded || !state.collaborators?.length || !state.admins?.length) {
          useAppStore.setState(buildInitial());
        }
      },
    }
  )
);

export function overlaps(aStart: string, aEnd: string, bStart: string, bEnd: string) {
  return !(aEnd < bStart || bEnd < aStart);
}

export function findShiftConflict(
  collaboratorId: string,
  dataInicio: string,
  dataFim: string
): { collaborator: Collaborator; scheduled: ScheduledVacation } | null {
  const s = useAppStore.getState();
  const me = s.collaborators.find((c) => c.id === collaboratorId);
  if (!me || !me.turno) return null;
  for (const sv of s.scheduled) {
    if (sv.collaboratorId === collaboratorId) continue;
    const other = s.collaborators.find((c) => c.id === sv.collaboratorId);
    if (!other || other.turno !== me.turno) continue;
    if (overlaps(dataInicio, dataFim, sv.dataInicio, sv.dataFim)) {
      return { collaborator: other, scheduled: sv };
    }
  }
  return null;
}
