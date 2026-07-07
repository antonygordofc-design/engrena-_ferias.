// Hook simples de relato de erros para o error boundary da aplicação.
// Por padrão só loga no console. Troque o corpo desta função para
// integrar com Sentry, LogRocket, etc. caso queira.
export function reportAppError(error: unknown, context: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  console.error("[app-error]", error, {
    route: window.location.pathname,
    ...context,
  });
}
