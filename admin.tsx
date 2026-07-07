import { createFileRoute, Link } from "@tanstack/react-router";
import { AppHeader } from "@/components/AppHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";

export const Route = createFileRoute("/guia")({
  head: () => ({ meta: [{ title: "Guia de Uso — EngrenaFérias" }] }),
  component: Guia,
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="metal-plate p-6">
      <h2 className="text-xl font-bold mb-3 text-primary">{title}</h2>
      <div className="text-sm text-muted-foreground space-y-2 leading-relaxed">{children}</div>
    </Card>
  );
}

function Guia() {
  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <main className="flex-1 max-w-4xl mx-auto px-4 py-10 w-full space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Guia de Uso</h1>
          <Button asChild variant="outline">
            <Link to="/">
              <Home className="mr-2 h-4 w-4" /> Voltar ao início
            </Link>
          </Button>
        </div>

        <Section title="1. Acessando o sistema">
          <p>Na tela inicial, escolha <b>Sou Colaborador</b> ou <b>Sou Administrador</b>.</p>
          <p><b>Colaborador:</b> informe sua matrícula, <b>NOME COMPLETO</b> e CPF. Qualquer colaborador pode entrar — se for o primeiro acesso, seu cadastro é criado automaticamente.</p>
          <p><b>Administrador:</b> apenas usuários autorizados (Adilson, Junio, ADMant) podem entrar.</p>
        </Section>

        <Section title="2. Módulo do Colaborador">
          <p><b>Tempo de Férias Disponível:</b> mostra desde quando você tem direito, o vencimento e avisa se há outro colaborador do seu turno já com férias programadas no mesmo período.</p>
          <p><b>Dias Disponíveis:</b> calendário com dias livres (verde), dias com férias programadas (laranja) e datas importantes (vermelho).</p>
          <p><b>Solicitar Férias:</b> escolha as datas, quantidade de dias, observações e o supervisor responsável (Adilson ou Junio). Sua solicitação fica em aberto até a aprovação.</p>
          <p>Quando o supervisor aprovar, você verá uma mensagem de confirmação ao acessar novamente.</p>
        </Section>

        <Section title="3. Módulo do Administrador">
          <p><b>Férias Programadas:</b> lista de todas as férias já agendadas/aprovadas da equipe.</p>
          <p><b>Dias Disponíveis:</b> calendário editável; você pode remover programações e adicionar datas importantes.</p>
          <p><b>Férias Solicitadas:</b> fila de solicitações pendentes. Você só vê as solicitações destinadas a você (Adilson ou Junio). Aprove ou rejeite com um clique.</p>
          <p><b>Trocar Senha:</b> no primeiro acesso, troque sua senha provisória por uma definitiva.</p>
        </Section>

        <Section title="4. Área Exclusiva ADMant">
          <p>O usuário <b>ADMant</b> tem acesso à área de <b>Manutenção</b>, que permite:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Importar planilhas de férias já existentes (Excel ou CSV);</li>
            <li>Cadastrar manualmente colaboradores e definir turno / supervisor;</li>
            <li>Adicionar datas importantes (paradas de manutenção etc.) ao calendário.</li>
          </ul>
        </Section>

        <Section title="5. Dicas">
          <ul className="list-disc pl-6 space-y-1">
            <li>Sempre confira o turno do colaborador para que o alerta de conflito funcione corretamente.</li>
            <li>Datas importantes bloqueiam o calendário visualmente, sinalizando indisponibilidade.</li>
            <li>O botão <b>Sair</b> encerra a sessão atual com segurança.</li>
          </ul>
        </Section>
      </main>
    </div>
  );
}
