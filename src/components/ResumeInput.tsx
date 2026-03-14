import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, Upload, Keyboard, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type InputMode = "paste" | "upload" | null;

interface ResumeInputProps {
  onSubmit: (text: string) => void;
}

export function ResumeInput({ onSubmit }: ResumeInputProps) {
  const [mode, setMode] = useState<InputMode>(null);
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result as string;
      setText(content);
      setMode("paste");
    };
    reader.readAsText(file);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, bounce: 0 }}
      className="w-full max-w-lg mx-auto"
    >
      <div className="rounded-xl border border-border bg-card p-6 shadow-card">
        {!mode && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Choose input method</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setMode("paste")}
                className="flex flex-col items-center gap-2 rounded-lg border border-border p-4 transition-colors hover:border-primary hover:bg-primary/5"
              >
                <Keyboard className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium text-foreground">Paste Text</span>
                <span className="text-[11px] text-muted-foreground">Copy & paste resume</span>
              </button>
              <label className="flex flex-col items-center gap-2 rounded-lg border border-border p-4 transition-colors hover:border-primary hover:bg-primary/5 cursor-pointer">
                <Upload className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium text-foreground">Upload File</span>
                <span className="text-[11px] text-muted-foreground">.txt, .md supported</span>
                <input
                  type="file"
                  accept=".txt,.md,.text"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>
            </div>
          </div>
        )}

        {mode === "paste" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">
                  {fileName || "Paste your resume"}
                </h3>
              </div>
              <button
                onClick={() => { setMode(null); setText(""); setFileName(""); }}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Change method
              </button>
            </div>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your resume content here... Include skills, experience, education, projects, and certifications for best results."
              className="min-h-[200px] resize-none font-mono text-xs leading-relaxed"
            />
            <p className="text-[11px] text-muted-foreground">
              {text.length > 0 ? `${text.split(/\s+/).filter(Boolean).length} words detected` : "Minimum 50 words recommended"}
            </p>
          </div>
        )}
      </div>

      {mode === "paste" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4"
        >
          <Button
            onClick={() => text.trim().length > 20 && onSubmit(text)}
            disabled={text.trim().length <= 20}
            size="lg"
            className="w-full gap-2 text-sm font-semibold h-12 rounded-lg animate-shimmer disabled:animate-none disabled:bg-muted disabled:text-muted-foreground"
          >
            Analyze My Skills
            <ArrowRight className="h-4 w-4" />
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
}
