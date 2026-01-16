"use client";

export default function PromptEditor({
  prompt,
  setPrompt,
}: {
  prompt: string;
  setPrompt: (v: string) => void;
}) {
  return (
    <div className="h-full flex flex-col bg-white rounded-xl shadow-lg border">
      {/* HEADER */}
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold">
          🤖 Agent / System Prompt
        </h2>
        <p className="text-sm text-gray-500">
          Określ kim jest asystent i jak ma odpowiadać
        </p>
      </div>

      {/* TEXTAREA */}
      <div className="flex-1 p-4">
        <textarea
          value={prompt}
          onChange={(e) =>
            setPrompt(e.target.value)
          }
          placeholder="Np. Jesteś asystentem firmy X, odpowiadaj profesjonalnie, krótko i po polsku…"
          className="w-full h-full resize-none rounded-lg border bg-gray-50 p-4 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-black"
        />
      </div>

      {/* FOOTER */}
      <div className="p-4 border-t flex items-center justify-between text-xs text-gray-500">
        <span>
          Prompt używany przy każdej odpowiedzi
        </span>
        <span className="text-green-600">
          ✓ Aktywny
        </span>
      </div>
    </div>
  );
}
