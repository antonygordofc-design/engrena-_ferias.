import { createFileRoute, Navigate, Outlet, useNavigate } from "@tanstack/react-router";
import { AppHeader } from "@/components/AppHeader";
import { BackButton } from "@/components/BackButton";
import { useAppStore } from "@/lib/store";
import { useEffect } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/colaborador")({
  ssr: false,
  component: ColaboradorLayout,
});

function ColaboradorLayout() {
  const session = useAppStore((s) => s.session);
  const requests = useAppStore((s) => s.requests);
  const collaborators = useAppStore((s) => s.collaborators);
  const markSeen = useAppStore((s) => s.markRequestSeen);

  useEffect(() => {
    if (session?.type !== "colaborador") return;
    const pending = requests.filter(
      (r) => r.collaboratorId === session.collaboratorId && r.status === "aprovada" && !r.seen,
    );
    pending.forEach((r) => {
      toast.success("Suas férias foram CONFIRMADAS!", {
        description: `Período: ${r.dataInicio} a ${r.dataFim} (${r.dias} dias)`,
        duration: 8000,
      });
      markSeen(r.id);
    });
    const rejected = requests.filter(
      (r) => r.collaboratorId === session.collaboratorId && r.status === "rejeitada" && !r.seen,
    );
    rejected.forEach((r) => {
      toast.error("Solicitação rejeitada", {
        description: `Período: ${r.dataInicio} a ${r.dataFim}`,
      });
      markSeen(r.id);
    });
  }, [session, requests, markSeen]);

  if (!session || session.type !== "colaborador") {
    return <Navigate to="/login/colaborador" />;
  }

  const collab = collaborators.find((c) => c.id === session.collaboratorId);

  return (
    <div className="min-h-dvh flex flex-col">
      <AppHeader rightLabel={collab ? `Colaborador: ${collab.nomeCompleto}` : ""} />
      <main className="flex-1 max-w-5xl mx-auto px-4 py-8 w-full">
        <BackButton fallback="/colaborador" />
        <Outlet />
      </main>
    </div>
  );
}

