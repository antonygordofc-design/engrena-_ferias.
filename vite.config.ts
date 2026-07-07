import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppStore } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/senha")({
  component: TrocarSenha,
});

function TrocarSenha() {
  const session = useAppStore((s) => s.session);
  const change = useAppStore((s) => s.changeAdminPassword);
  const navigate = useNavigate();
  const [nova, setNova] = useState("");
  const [conf, setConf] = useState("");

  if (session?.type !== "admin") return null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nova.length < 4) { toast.error("Senha muito curta."); return; }
    if (nova !== conf) { toast.error("As senhas não conferem."); return; }
    change(session.username, nova);
    toast.success("Senha atualizada!");
    navigate({ to: "/admin" });
  };

  return (
    <div className="max-w-md">
      <h1 className="text-3xl font-bold mb-4">Trocar Senha</h1>
      <Card className="metal-plate p-6">
        <form onSubmit={submit} className="space-y-4">
          <div><Label>Nova senha</Label><Input type="password" value={nova} onChange={(e) => setNova(e.target.value)} /></div>
          <div><Label>Confirmar nova senha</Label><Input type="password" value={conf} onChange={(e) => setConf(e.target.value)} /></div>
          <Button type="submit" className="w-full">Atualizar</Button>
        </form>
      </Card>
    </div>
  );
}
