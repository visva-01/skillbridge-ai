import { Target, RotateCcw } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function Header({ onReset }: { onReset?: () => void }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur-sm">
      <div className="container flex h-14 items-center justify-between">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Target className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold tracking-tight text-foreground">
            SkillBridge<span className="text-primary"> AI</span>
          </span>
        </button>
        {!isHome && onReset && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              onReset();
              navigate("/");
            }}
            className="gap-2 text-muted-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Start Over
          </Button>
        )}
      </div>
    </header>
  );
}
