// Dados reais — projeto EngrenaFérias / antony (segurança).
// Apenas as matrículas listadas aqui são consideradas válidas para login.
import type { Collaborator, ScheduledVacation } from "./types";

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

function md(s: string | null): string | null {
  // converte M/D/YYYY -> YYYY-MM-DD
  if (!s) return null;
  const [m, d, y] = s.split("/");
  return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
}
function addDays(iso: string, n: number): string {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

// [matricula, nome, terminoConcessao, aquisitivoInicio, aquisitivoTermino, limiteSaida, diasFerias, saldoDias]
type Row = [string, string, string, string, string | null, string | null, number, number];

const COLABS: Row[] = [
  ["14842", "ADENILTON RESSAI DOS SANTOS", "6/9/2026", "6/10/2025", "6/9/2026", "3/5/2026", 30, 18],
  ["10318", "ADILSON ZWARYCZ JUNIOR", "1/4/2026", "1/5/2024", "1/4/2025", "12/4/2025", 12, 18],
  ["10740", "ALESSANDRO RISSATO CARTELLI", "3/9/2026", "3/10/2024", "3/9/2025", "12/9/2025", 12, 18],
  ["14320", "ANDERSON HEITOR MACHADO DE CAMPOS", "7/16/2026", "7/17/2025", "7/16/2026", "6/16/2026", 30, 2.5],
  ["13748", "ANDRE EZEQUIEL VIER DE CAMARGO DA CRUZ", "4/5/2027", "4/6/2026", "4/5/2027", "3/5/2027", 30, 5],
  ["13960", "BRUNO DE LIMA SCHNEIDER", "10/9/2026", "10/10/2025", "10/9/2026", "6/16/2026", 30, 22.5],
  ["14317", "BRUNO SILVA FERREIRA", "7/16/2026", "7/17/2025", "7/16/2026", "2/5/2026", 30, 15.5],
  ["12428", "CASSIO AGUSTENUS FIUZA PEREIRA", "5/10/2027", "5/11/2025", "5/10/2027", "4/10/2026", 18, 12],
  ["14406", "CELSO ROLAO", "9/17/2026", "9/18/2024", "9/17/2025", "8/17/2025", 30, 2.5],
  ["13525", "DIEGO SANTOS PAIXAO", "9/19/2026", "9/20/2025", "9/19/2026", "8/19/2025", 30, 22.5],
  ["14451", "EDEMAR FRANCISCO GARDACHO", "10/6/2026", "10/7/2025", "10/6/2026", "9/5/2026", 30, 12],
  ["13553", "EDER LOPES DE CAMARGO", "10/18/2026", "10/19/2024", "10/18/2025", "9/18/2025", 30, 10],
  ["12927", "EMERSON DE BARROS MACHADO", "1/19/2027", "1/20/2025", "1/19/2026", "12/19/2026", 30, 17.5],
  ["15268", "FELIPE PELOSI JUNIOR", "5/18/2027", "5/19/2024", "5/18/2025", "4/18/2027", 30, 0],
  ["11089", "FERNANDO DOS SANTOS", "6/30/2026", "7/1/2024", "6/30/2025", "5/30/2026", 30, 2.5],
  ["13118", "FILIPE EDUARDO DE LIMA", "10/7/2026", "10/8/2025", "10/7/2025", "9/7/2026", 30, 22.5],
  ["12390", "GERMANO DE REZENDE", "2/20/2027", "2/21/2026", "2/20/2027", "1/20/2027", 30, 0],
  ["14652", "GIAN DE MELO FABRICIO", "3/4/2026", "3/5/2025", "3/4/2026", "2/4/2027", 30, 22.5],
  ["12864", "GILBERTO ALEXANDRE RAMOS", "10/9/2026", "10/9/2024", "10/8/2025", "9/8/2025", 30, 22.5],
  ["10389", "GILBERTO PORTELA PIRES", "7/1/2026", "6/30/2025", "7/1/2024", "5/30/2026", 30, 0],
  ["10051", "GILMAR FRANCISCO DOS SANTOS", "1/7/2027", "1/8/2025", "1/7/2026", "12/7/2026", 15, 0],
  ["15219", "HENRIQUE DE OLIVEIRA DE LIMA", "4/13/2027", "4/14/2025", "4/13/2026", "3/13/2027", 30, 0],
  ["15342", "ISADORA BINI MAZZUCO", "6/16/2026", "6/15/2026", null, "5/15/2026", 30, 0],
  ["13324", "JEFERSON ALVES", "3/21/2027", "3/22/2025", "3/21/2026", "2/21/2027", 30, 7.5],
  ["13552", "JEFERSON JOSE ANTUNES DAS CHAGAS", "10/18/2026", "10/19/2024", "10/18/2025", "9/18/2025", 30, 5],
  ["10760", "JOAO ILSON SPIVACOSKI", "5/9/2026", "5/10/2024", "5/9/2025", "4/9/2027", 12, 18],
  ["12088", "JOAO JOCELIM FERREIRA", "2/24/2027", "2/25/2026", "2/24/2026", "1/24/2027", 30, 20],
  ["10324", "JOELSON DE CRISTO", "2/9/2027", "2/10/2025", "2/9/2026", "1/9/2027", 12, 12.5],
  ["13369", "JOICE MARCAL", "5/5/2026", "5/6/2025", "5/5/2026", "4/5/2026", 18, 12],
  ["13591", "JONIELSON BARROS DA LUZ", "11/18/2025", "11/19/2023", "11/18/2024", "10/18/2026", 30, 17.5],
  ["10388", "JOSENEI VINICIUS SCHELUCHUHAK", "6/30/2026", "7/1/2025", "6/30/2024", "5/30/2026", 12, 18],
  ["14310", "JUNIO SILVA CREVELARO", "7/16/2026", "7/17/2025", "7/16/2026", "6/16/2026", 30, 9.5],
  ["14315", "JUNIOR HENRIQUE RIBEIRO", "7/6/2026", "7/7/2025", "7/6/2026", "6/6/2026", 18, 12],
  ["10929", "LEANDRO DIAS MENDES NASCIMENTO", "8/1/2026", "8/2/2025", "8/1/2026", "7/1/2026", 12, 18],
  ["12987", "LEANDRO DURAT OBAL", "3/29/2026", "3/30/2024", "3/29/2025", "2/28/2026", 18, 12],
  ["13750", "LUCAS DOS SANTOS", "4/5/2026", "4/6/2024", "4/5/2025", "3/5/2027", 30, 22.5],
  ["11319", "LUIZ FRANCZUK", "3/31/2026", "4/1/2024", "3/31/2025", "2/28/2026", 30, 0],
  ["10227", "LUIZ RAMOS DE LIMA", "3/4/2026", "3/5/2025", "3/4/2026", "2/4/2026", 30, 0],
  ["14336", "MAGNA CONCEICAO DE LIMA", "7/16/2026", "7/17/2025", "7/16/2026", "6/16/2026", 30, 2.5],
  ["11106", "MARCELO MACHADO", "7/9/2026", "7/10/2024", "7/9/2025", "6/9/2026", 30, 0],
  ["14244", "MARCOS BALCOTA", "5/7/2027", "5/8/2024", "5/7/2026", "4/7/2027", 30, 5],
  ["11954", "MARCOS DE AUDA", "4/13/2026", "4/14/2025", "4/13/2026", "3/14/2026", 30, 7.5],
  ["12875", "MARCOS ROBERTO MARTINS DE ALMEIDA", "10/29/2026", "10/30/2024", "10/29/2025", "9/29/2025", 18, 20],
  ["10562", "MAXIMILIANO ABRAO", "8/10/2026", "8/11/2024", "8/10/2025", "7/10/2026", 30, 20],
  ["15043", "MIGUEL EDUARDO DA SILVA MICHALCZYSZYN", "11/3/2026", "11/4/2024", "11/3/2025", "10/3/2026", 30, 20],
  ["14607", "MORONI MARGRAF LOPES", "2/5/2027", "2/6/2026", "2/5/2027", "1/5/2027", 18, 12],
  ["13661", "NATHAN SOUZA DZUBATEI", "1/19/2027", "1/20/2025", "1/19/2026", "12/19/2026", 30, 17.5],
  ["12076", "PAULO JOSNEI SCHEIFER", "11/30/2025", "12/1/2023", "11/30/2024", "10/30/2025", 15, 15],
  ["12271", "PEDRO HENRIQUE SOUTHIER", "8/31/2026", "9/1/2025", "8/31/2026", "7/31/2026", 12, 18],
  ["14889", "RAFAEL DE LIMA VITEK", "7/3/2026", "7/4/2024", "7/3/2025", "6/3/2026", 30, 0],
  ["12992", "RIVALDO VIEIRA DA SILVA", "4/21/2026", "4/22/2024", "4/21/2025", "3/21/2026", 30, 18],
  ["10772", "ROBERTO GARDIM", "6/19/2026", "6/20/2024", "6/19/2025", "5/19/2026", 30, 12],
  ["13825", "RONALDO DE JESUS DE MORAIS", "6/5/2026", "6/6/2024", "6/5/2025", "5/5/2026", 30, 12],
  ["15212", "TATIANE DOS SANTOS LIMA", "4/13/2027", "4/14/2025", "4/13/2026", "3/13/2027", 30, 7.5],
  ["11119", "TIAGO DE LIMA MARTINS", "11/19/2026", "11/20/2023", "11/19/2025", "10/19/2026", 30, 12.5],
  ["11466", "WALMIR DO ROSARIO", "9/30/2025", "10/1/2023", "9/30/2024", "8/30/2025", 30, 0],
  ["12876", "WELINTON DE ALMEIDA PEDROSO", "10/29/2026", "10/29/2025", "10/29/2026", "9/29/2026", 30, 8],
];

// Programações iniciais (origem: importado da planilha)
// [matricula, dataInicio M/D/YYYY, dias]
const PROGRAMACOES: Array<[string, string, number]> = [
  ["14842", "9/8/2025", 30],
  ["10318", "7/7/2025", 12],
  ["10318", "12/10/2025", 18],
  ["10740", "7/14/2025", 12],
  ["10740", "1/5/2026", 18],
  ["14320", "12/8/2025", 30],
  ["13748", "9/8/2025", 8],
  ["13748", "12/22/2025", 12],
  ["14317", "10/13/2025", 25],
  ["12428", "9/29/2025", 18],
  ["14406", "4/1/2026", 30],
  ["13525", "9/1/2025", 9],
  ["14451", "7/14/2025", 18],
  ["13553", "11/10/2026", 30],
  ["12927", "1/26/2026", 30],
  ["11089", "11/3/2025", 30],
  ["14652", "9/1/2025", 30],
  ["10389", "11/24/2025", 30],
  ["13552", "7/31/2025", 15],
  ["13552", "12/22/2025", 15],
  ["10760", "7/7/2025", 12],
  ["12088", "7/20/2026", 30],
  ["10324", "12/1/2025", 30],
  ["13369", "9/29/2025", 18],
  ["13591", "9/8/2025", 12],
  ["10388", "1/12/2026", 18],
  ["14315", "11/17/2025", 18],
  ["10929", "7/7/2025", 12],
  ["12987", "7/7/2025", 18],
];

export function buildSeed(): { collaborators: Collaborator[]; scheduled: ScheduledVacation[] } {
  const collaborators: Collaborator[] = [];
  const byMat = new Map<string, Collaborator>();

  for (const r of COLABS) {
    const [mat, nome, term, aqIni, aqFim, lim, dias, saldo] = r;
    const c: Collaborator = {
      id: uid(),
      matricula: mat,
      nomeCompleto: nome,
      cpf: "000.000.000-00",
      turno: null,
      supervisor: null,
      diasDisponiveis: dias + saldo,
      diasAbono: 0,
      periodoAquisitivoInicio: md(aqIni)!,
      periodoAquisitivoTermino: md(aqFim),
      dataTerminoConcessao: md(term)!,
      periodoVencimento: md(term)!,
      limiteSaida: md(lim),
    };
    collaborators.push(c);
    byMat.set(mat, c);
  }

  const scheduled: ScheduledVacation[] = [];
  for (const [mat, ini, dias] of PROGRAMACOES) {
    const c = byMat.get(mat);
    if (!c) continue;
    const iniIso = md(ini)!;
    scheduled.push({
      id: uid(),
      collaboratorId: c.id,
      dataInicio: iniIso,
      dataFim: addDays(iniIso, dias - 1),
      dias,
      tipo: "Individual",
      origem: "importado",
    });
  }

  return { collaborators, scheduled };
}
