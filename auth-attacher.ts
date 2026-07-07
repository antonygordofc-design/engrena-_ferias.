import { Link, useNavigate } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/button";
import { BookOpen, LogOut } from "lucide-react";
import { useAppStore } from "@/lib/store";

export function AppHeader({ rightLabel }: { rightLabel?: string }) {
  const session = useAppStore((s) => s.session);
  const logout = useAppStore((s) => s.logout);
  const navigate = useNavigate();

  return (
    <header className="metal-plate sticky top-0 z-40 border-b">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-4 py-3">
        <Link to="/">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          {rightLabel && (
            <span className="hidden sm:inline text-sm text-muted-foreground mr-2">
              {rightLabel}
            </span>
          )}
          <Button variant="ghost" size="sm" asChild>
            <Link to="/guia">
              <BookOpen className="mr-1 h-4 w-4" />
              Guia
            </Link>
          </Button>
          {session && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                logout();
                navigate({ to: "/" });
              }}
            >
              <LogOut className="mr-1 h-4 w-4" />
              Sair
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
