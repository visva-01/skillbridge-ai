import { motion } from "framer-motion";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface SkillBarProps {
  name: string;
  level: number;
  requiredLevel?: number;
  gap?: number;
  showGap?: boolean;
}

export function SkillBar({ name, level, requiredLevel, gap, showGap = true }: SkillBarProps) {
  const getBarColor = () => {
    if (level >= 80) return "bg-gap-high";
    if (level >= 50) return "bg-warning";
    return "bg-gap-low";
  };

  const getLabel = () => {
    if (level >= 80) return "Strong";
    if (level >= 50) return "Developing";
    return "Gap";
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="group cursor-default">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-medium text-foreground">{name}</span>
            <span className="font-mono text-xs font-semibold text-muted-foreground">
              {level}%
              {showGap && gap !== undefined && gap > 0 && (
                <span className="ml-1.5 text-warning">−{gap}%</span>
              )}
            </span>
          </div>
          <div className="relative h-2 w-full overflow-hidden rounded-sm bg-secondary">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${level}%` }}
              transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
              className={`absolute inset-y-0 left-0 rounded-sm ${getBarColor()}`}
            />
            {requiredLevel && (
              <div
                className="absolute top-0 h-full w-0.5 bg-foreground/30"
                style={{ left: `${Math.min(requiredLevel, 100)}%` }}
              />
            )}
          </div>
        </div>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-xs">
        <p className="font-mono text-xs">
          {name}: {getLabel()} ({level}%)
          {requiredLevel && `. Required: ${requiredLevel}%.`}
          {gap !== undefined && gap > 0 && ` Gap: ${gap} points.`}
        </p>
      </TooltipContent>
    </Tooltip>
  );
}
