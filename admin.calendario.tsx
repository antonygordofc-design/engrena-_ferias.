// SEGURANÇA: dados sensíveis da empresa real — projeto mantido por antony.
export type Turno = "1" | "2" | "3" | null;
export type Supervisor = "Adilson" | "Junio";

export interface Collaborator {
  id: string;
  matricula: string;
  nomeCompleto: string;
  cpf: string;
  turno: Turno;
  supervisor: Supervisor | null;
  diasDisponiveis: number;
  diasAbono: number;
  // Períodos
  periodoAquisitivoInicio: string; // ISO date — Início do Período Aquisitivo
  periodoAquisitivoTermino: string | null; // ISO date — Término do Período Aquisitivo
  dataTerminoConcessao: string; // ISO date — Data Término de Concessão
  periodoVencimento: string; // (mantido p/ compat) = dataTerminoConcessao
  limiteSaida: string | null; // ISO date — Limite para Saída
}

export interface ScheduledVacation {
  id: string;
  collaboratorId: string;
  dataInicio: string;
  dataFim: string;
  dias: number;
  tipo: "Individual" | "Coletiva";
  origem: "importado" | "aprovado" | "manual";
}

export interface VacationRequest {
  id: string;
  collaboratorId: string;
  dataInicio: string;
  dataFim: string;
  dias: number;
  observacoes: string;
  supervisor: Supervisor;
  status: "em_aberto" | "aprovada" | "rejeitada";
  createdAt: string;
  decidedAt?: string;
  seen: boolean;
}

export interface CalendarEvent {
  id: string;
  titulo: string;
  descricao: string;
  dataInicio: string;
  dataFim: string;
  tipo: "parada_manutencao" | "importante";
}

export interface AdminUser {
  username: "Adilson" | "Junio" | "ADMant";
  password: string;
  mustChange: boolean;
}

export type Session =
  | { type: "colaborador"; collaboratorId: string }
  | { type: "admin"; username: AdminUser["username"] }
  | null;
