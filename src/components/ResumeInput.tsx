import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, Upload, Keyboard, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import * as pdfjsLib from "pdfjs-dist";
import mammoth from "mammoth";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

type InputMode = "paste" | "upload" | null;

interface ResumeInputProps {
  onSubmit: (text: string) => void;
}

async function extractPdfText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    pages.push(content.items.map((item: any) => item.str).join(" "));
  }
  return pages.join("\n");
}

async function extractDocxText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

export function ResumeInput({ onSubmit }: ResumeInputProps) {
  const [mode, setMode] = useState<InputMode>(null);
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [parsing, setParsing] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setParsing(true);

    try {
      let content: string;
      const ext = file.name.toLowerCase().split(".").pop();

      if (ext === "pdf") {
        content = await extractPdfText(file);
      } else if (ext === "docx") {
        content = await extractDocxText(file);
      } else {
        content = await file.text();
      }

      setText(content);
      setMode("paste");
    } catch (err) {
      console.error("File parsing error:", err);
      setText("");
      setFileName("Error parsing file. Try pasting text instead.");
      setMode("paste");
    } finally {
      setParsing(false);
    }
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
                <span className="text-[11px] text-muted-foreground">.pdf, .docx, .txt</span>
                <input
                  type="file"
                  accept=".pdf,.docx,.txt,.md,.text"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>
            </div>
          </div>
        )}

        {parsing && (
          <div className="flex items-center justify-center gap-2 py-8">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <span className="text-sm text-muted-foreground">Parsing file...</span>
          </div>
        )}

        {mode === "paste" && !parsing && (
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
