import { useRef, useEffect } from "react";
import { motion } from "framer-motion";

interface TerminalLogProps {
  lines: string[];
  progress: number;
}

export function TerminalLog({ lines, progress }: TerminalLogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  return (
    <div className="w-full max-w-lg mx-auto">
      <div className="rounded-xl border border-border bg-foreground overflow-hidden shadow-elevated">
        {/* Terminal header */}
        <div className="flex items-center gap-1.5 border-b border-border/20 px-4 py-2.5">
          <div className="h-2.5 w-2.5 rounded-full bg-destructive/70" />
          <div className="h-2.5 w-2.5 rounded-full bg-warning/70" />
          <div className="h-2.5 w-2.5 rounded-full bg-primary/70" />
          <span className="ml-2 text-[10px] font-mono text-background/50">skillbridge-analysis</span>
        </div>
        {/* Terminal body */}
        <div ref={scrollRef} className="h-48 overflow-y-auto p-4 font-mono text-xs">
          {lines.map((line, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.15 }}
              className={`mb-1 ${
                line.includes("Found:")
                  ? "text-primary"
                  : line.includes("complete")
                  ? "text-primary font-bold"
                  : "text-background/70"
              }`}
            >
              {line}
            </motion.div>
          ))}
          <span className="inline-block w-2 h-3.5 bg-primary/80 animate-terminal-blink" />
        </div>
      </div>
      {/* Progress bar */}
      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <motion.div
          className="h-full rounded-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
      <p className="mt-2 text-center font-mono text-xs text-muted-foreground">{progress}% complete</p>
    </div>
  );
}
