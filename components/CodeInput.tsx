import { useRef, useState } from "react";

const MAX_CHARS = 10000;
const MAX_LINES = 300;

interface Props {
  code: string;
  onChange: (val: string) => void;
}

export default function CodeInput({ code, onChange }: Props) {
  const [tab, setTab] = useState<"paste" | "upload">("paste");
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const lineCount = code.split("\n").length;
  const charCount = code.length;
  const overLimit = charCount > MAX_CHARS || lineCount > MAX_LINES;

  function handleFile(file: File) {
    const reader = new FileReader();
    reader.onload = e => {
      const text = (e.target?.result as string) ?? "";
      onChange(text);
      setTab("paste");
    };
    reader.readAsText(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  return (
    <div className="w-full">
      {/* Glowing red-bordered container */}
      <div
        className="rounded-xl bg-black p-3"
        style={{
          border: "1.5px solid rgba(255,0,0,0.75)",
          boxShadow:
            "0 0 22px rgba(255,0,0,0.22), inset 0 0 24px rgba(255,0,0,0.05)",
        }}
      >
        {/* Tabs */}
        <div className="flex border-b border-[#262626] px-1">
          {(["paste", "upload"] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2.5 text-xs font-semibold tracking-widest uppercase transition-colors border-b-2 -mb-px ${
                tab === t
                  ? "text-[#FF0000] border-[#FF0000]"
                  : "text-gray-500 border-transparent hover:text-gray-300"
              }`}
            >
              {t === "paste" ? "Paste Code" : "Upload File"}
            </button>
          ))}
        </div>

        {/* Inset inner panel */}
        <div className="mt-3 rounded-lg border border-[#1c1c1c] bg-[#080808] overflow-hidden">
          {tab === "paste" && (
            <div className="relative">
              <textarea
                value={code}
                onChange={e => onChange(e.target.value)}
                placeholder={`// Paste your AI-generated code here...\nfunction handleUserInput(input) {\n  // Let's hope this works...\n  eval(input);\n}`}
                rows={15}
                className="w-full bg-transparent px-5 py-4 text-sm text-gray-200 font-mono placeholder-gray-600 focus:outline-none leading-relaxed"
                style={{ fontFamily: "JetBrains Mono, Fira Code, monospace" }}
              />
              <div
                className={`absolute bottom-3 right-4 text-xs ${
                  overLimit ? "text-red-400" : "text-gray-600"
                }`}
              >
                {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()} chars · {lineCount} / {MAX_LINES} lines
              </div>
            </div>
          )}

          {tab === "upload" && (
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
              className={`h-[22rem] flex flex-col items-center justify-center cursor-pointer transition-colors ${
                dragOver ? "bg-[#1a1a1a]" : "bg-transparent"
              } hover:bg-[#111]`}
            >
              <span className="text-gray-500 text-sm">Drop a file or click to browse</span>
              <span className="text-gray-700 text-xs mt-1">.js .ts .py .php .rb .go .java .html .css .txt</span>
              <input
                ref={fileRef}
                type="file"
                accept=".js,.ts,.jsx,.tsx,.py,.php,.rb,.go,.java,.html,.css,.txt,.md"
                className="hidden"
                onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />
            </div>
          )}
        </div>
      </div>

      {overLimit && (
        <p className="text-xs text-red-400 mt-2">
          Limit exceeded. Paste the most critical file section (max {MAX_LINES} lines / {MAX_CHARS.toLocaleString()} chars).
        </p>
      )}
    </div>
  );
}
