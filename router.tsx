// BackButton — acessibilidade: seta de voltar em qualquer página.
// antony / EngrenaFérias.
import { useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export function BackButton({ fallback = "/" }: { fallback?: string }) {
  const router = useRouter();
  const handle = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.history.back();
    } else {
      router.navigate({ to: fallback });
    }
  };
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={handle}
      className="mb-4 -ml-2 text-muted-foreground hover:text-foreground"
      aria-label="Voltar para a página anterior"
    >
      <ArrowLeft className="mr-1 h-4 w-4" />
      Voltar
    </Button>
  );
}
