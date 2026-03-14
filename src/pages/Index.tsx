import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Target, BarChart3, Calendar, Zap } from "lucide-react";
import { Header } from "@/components/Header";
import { ResumeInput } from "@/components/ResumeInput";
import { TerminalLog } from "@/components/TerminalLog";
import { RoleCard } from "@/components/RoleCard";
import { SkillBar } from "@/components/SkillBar";
import { RoadmapAccordion } from "@/components/RoadmapAccordion";
import { analyzeResume, type RoleMatch, type Skill } from "@/lib/analysis-engine";
import { Button } from "@/components/ui/button";
import { ArrowLeft, RotateCcw, Trophy } from "lucide-react";

type AppState = "input" | "analyzing" | "results" | "detail";

const Index = () => {
  const [state, setState] = useState<AppState>("input");
  const [logLines, setLogLines] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [roles, setRoles] = useState<RoleMatch[]>([]);
  const [selectedRole, setSelectedRole] = useState<RoleMatch | null>(null);

  const handleReset = useCallback(() => {
    setState("input");
    setLogLines([]);
    setProgress(0);
    setSkills([]);
    setRoles([]);
    setSelectedRole(null);
  }, []);

  const handleSubmit = useCallback(async (text: string) => {
    setState("analyzing");
    setLogLines([]);
    setProgress(0);

    const result = await analyzeResume(text, (msg, prog) => {
      setLogLines(prev => [...prev, msg]);
      setProgress(prog);
    });

    setSkills(result.skills);
    setRoles(result.roles);

    // Brief pause after completion
    await new Promise(r => setTimeout(r, 500));
    setState("results");
  }, []);

  const handleTaskToggle = useCallback((taskId: string) => {
    setRoles(prev => prev.map(role => ({
      ...role,
      roadmap: role.roadmap.map(week => ({
        ...week,
        tasks: week.tasks.map(task =>
          task.id === taskId ? { ...task, completed: !task.completed } : task
        ),
      })),
    })));
    if (selectedRole) {
      setSelectedRole(prev => prev ? {
        ...prev,
        roadmap: prev.roadmap.map(week => ({
          ...week,
          tasks: week.tasks.map(task =>
            task.id === taskId ? { ...task, completed: !task.completed } : task
          ),
        })),
      } : null);
    }
  }, [selectedRole]);

  return (
    <div className="min-h-screen bg-background">
      <Header onReset={state !== "input" ? handleReset : undefined} />

      {state === "input" && <LandingSection onSubmit={handleSubmit} />}
      {state === "analyzing" && <AnalyzingSection lines={logLines} progress={progress} />}
      {state === "results" && (
        <ResultsSection
          roles={roles}
          onSelectRole={(role) => { setSelectedRole(role); setState("detail"); }}
          onReset={handleReset}
        />
      )}
      {state === "detail" && selectedRole && (
        <DetailSection
          role={selectedRole}
          onBack={() => setState("results")}
          onTaskToggle={handleTaskToggle}
          onReset={handleReset}
        />
      )}
    </div>
  );
};

function LandingSection({ onSubmit }: { onSubmit: (text: string) => void }) {
  return (
    <main className="container py-16 md:py-24">
      <div className="mx-auto max-w-2xl text-center mb-12">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground mb-6">
            <Target className="h-3 w-3 text-primary" />
            Career gap analysis engine
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground leading-[1.1]">
            Quantify your path to
            <br />
            <span className="text-primary">your next role.</span>
          </h1>
          <p className="mt-4 text-base text-muted-foreground leading-relaxed max-w-md mx-auto text-wrap-pretty">
            Upload your resume. Get a precise skill-gap analysis against top data science, ML, and engineering roles. Receive a 30-day execution plan.
          </p>
        </motion.div>
      </div>

      <ResumeInput onSubmit={onSubmit} />

      {/* Feature pills */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-16 flex flex-wrap justify-center gap-6 text-xs text-muted-foreground"
      >
        {[
          { icon: BarChart3, label: "Skill-level quantification" },
          { icon: Target, label: "Role-specific gap analysis" },
          { icon: Calendar, label: "30-day execution roadmap" },
          { icon: Zap, label: "Prioritized by impact" },
        ].map(({ icon: Icon, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <Icon className="h-3.5 w-3.5 text-primary" />
            {label}
          </div>
        ))}
      </motion.div>
    </main>
  );
}

function AnalyzingSection({ lines, progress }: { lines: string[]; progress: number }) {
  return (
    <main className="container flex flex-col items-center justify-center py-24">
      <motion.h2
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mb-8 text-xl font-bold text-foreground"
      >
        Analyzing your profile
      </motion.h2>
      <TerminalLog lines={lines} progress={progress} />
    </main>
  );
}

function ResultsSection({
  roles,
  onSelectRole,
  onReset,
}: {
  roles: RoleMatch[];
  onSelectRole: (role: RoleMatch) => void;
  onReset: () => void;
}) {
  return (
    <main className="container py-12 md:py-16">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
          Your Top Matching Roles
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Select a role to view your skill breakdown and 30-day roadmap.
        </p>
      </motion.div>

      <div className="mx-auto max-w-4xl grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {roles.map((role, i) => (
          <RoleCard key={role.id} role={role} index={i} onClick={() => onSelectRole(role)} />
        ))}
      </div>

      <div className="mt-10 text-center">
        <Button variant="ghost" onClick={onReset} className="gap-2 text-muted-foreground">
          <RotateCcw className="h-3.5 w-3.5" />
          Try Another Resume
        </Button>
      </div>
    </main>
  );
}

function DetailSection({
  role,
  onBack,
  onTaskToggle,
  onReset,
}: {
  role: RoleMatch;
  onBack: () => void;
  onTaskToggle: (taskId: string) => void;
  onReset: () => void;
}) {
  const totalTasks = role.roadmap.reduce((sum, w) => sum + w.tasks.length, 0);
  const completedTasks = role.roadmap.reduce(
    (sum, w) => sum + w.tasks.filter(t => t.completed).length, 0
  );

  return (
    <main className="container py-8 md:py-12">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to roles
        </button>

        <div className="mx-auto max-w-3xl">
          {/* Role header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                {role.title}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Skill breakdown and personalized 30-day roadmap
              </p>
            </div>
            <div className="text-right">
              <span className="font-mono text-3xl font-bold text-primary">{role.matchScore}%</span>
              <p className="text-[11px] text-muted-foreground">Match Score</p>
            </div>
          </div>

          {/* Skill bars */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-card mb-8">
            <h3 className="text-sm font-semibold text-foreground mb-5">Skill Assessment</h3>
            <div className="space-y-4">
              {role.skills.map((skill) => (
                <SkillBar
                  key={skill.name}
                  name={skill.name}
                  level={Math.round((skill.userLevel / Math.max(skill.requiredLevel, 1)) * 100)}
                  requiredLevel={100}
                  gap={skill.gap > 0 ? Math.round((skill.gap / skill.requiredLevel) * 100) : 0}
                />
              ))}
            </div>
          </div>

          {/* Roadmap */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-card">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">
                  30-Day Learning Roadmap
                </h3>
              </div>
              <span className="font-mono text-xs text-muted-foreground">
                {completedTasks}/{totalTasks} tasks
              </span>
            </div>
            {/* Progress */}
            <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}%` }}
              />
            </div>
            <RoadmapAccordion weeks={role.roadmap} onTaskToggle={onTaskToggle} />
          </div>

          <div className="mt-8 text-center">
            <Button variant="ghost" onClick={onReset} className="gap-2 text-muted-foreground">
              <RotateCcw className="h-3.5 w-3.5" />
              Try Another Role
            </Button>
          </div>
        </div>
      </motion.div>
    </main>
  );
}

export default Index;
