import { motion } from "framer-motion";
import { ArrowRight, Trophy } from "lucide-react";
import type { RoleMatch } from "@/lib/analysis-engine";

const brandTransition = { type: "spring" as const, duration: 0.4, bounce: 0 };

interface RoleCardProps {
  role: RoleMatch;
  onClick: () => void;
  index: number;
}

export function RoleCard({ role, onClick, index }: RoleCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...brandTransition, delay: index * 0.1 }}
      whileHover={{ y: -4 }}
      onClick={onClick}
      className="cursor-pointer rounded-xl border border-border bg-card p-6 shadow-card transition-shadow hover:shadow-elevated"
    >
      <div className="mb-4 flex items-start justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Trophy className="h-5 w-5 text-primary" />
        </span>
        <span className="font-mono text-sm font-bold text-primary">
          {role.matchScore}% MATCH
        </span>
      </div>
      <h3 className="text-xl font-bold tracking-tight text-foreground">
        {role.title}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        {role.criticalGaps} critical gap{role.criticalGaps !== 1 ? "s" : ""} identified
      </p>
      <div className="mt-6 flex items-center text-sm font-medium text-primary">
        View Roadmap
        <ArrowRight className="ml-2 h-4 w-4" />
      </div>
    </motion.div>
  );
}
