import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ExternalLink, Check, Clock } from "lucide-react";
import type { RoadmapWeek, RoadmapTask } from "@/lib/analysis-engine";

interface RoadmapAccordionProps {
  weeks: RoadmapWeek[];
  onTaskToggle?: (taskId: string) => void;
}

export function RoadmapAccordion({ weeks, onTaskToggle }: RoadmapAccordionProps) {
  const [openWeek, setOpenWeek] = useState<number | null>(0);

  return (
    <div className="divide-y divide-border">
      {weeks.map((week, idx) => (
        <div key={week.week}>
          <button
            onClick={() => setOpenWeek(openWeek === idx ? null : idx)}
            className="flex w-full items-center justify-between py-5 text-left transition-colors hover:bg-secondary/50 px-1"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 font-mono text-xs font-bold text-primary">
                W{week.week}
              </span>
              <div>
                <h4 className="text-sm font-semibold text-foreground">{week.title}</h4>
                <p className="text-xs text-muted-foreground">{week.focus}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                {week.estimatedHoursPerDay}h/day
              </span>
              <ChevronDown
                className={`h-4 w-4 text-muted-foreground transition-transform ${openWeek === idx ? "rotate-180" : ""}`}
              />
            </div>
          </button>
          <AnimatePresence>
            {openWeek === idx && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="relative pb-4 pl-5 ml-4">
                  {/* Stepper line */}
                  <div className="absolute left-0 top-0 bottom-4 w-0.5 bg-primary/20" />
                  <div className="space-y-3">
                    {week.tasks.map((task) => (
                      <TaskItem key={task.id} task={task} onToggle={onTaskToggle} />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

function TaskItem({ task, onToggle }: { task: RoadmapTask; onToggle?: (id: string) => void }) {
  return (
    <div className="relative flex gap-3">
      {/* Dot on stepper */}
      <div className="absolute -left-5 top-1.5 flex h-3 w-3 items-center justify-center">
        <div className={`h-2 w-2 rounded-full ${task.completed ? "bg-primary" : "bg-border"}`} />
      </div>
      <div className="flex-1 rounded-lg border border-border bg-card p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <button
              onClick={() => onToggle?.(task.id)}
              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                task.completed
                  ? "border-primary bg-primary"
                  : "border-muted-foreground/30 hover:border-primary"
              }`}
            >
              {task.completed && <Check className="h-3 w-3 text-primary-foreground" />}
            </button>
            <div>
              <p className={`text-sm font-medium ${task.completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                {task.title}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">{task.description}</p>
            </div>
          </div>
          <span className="shrink-0 rounded-md bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
            +{task.matchImpact}%
          </span>
        </div>
        {task.resource && (
          <a
            href={task.resourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            {task.resource}
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </div>
  );
}
