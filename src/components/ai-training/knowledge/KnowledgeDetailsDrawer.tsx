"use client";

import { useEffect } from "react";
import Button from "@/components/ui/Button";
import {
  KnowledgeProcessingStep,
  KnowledgeSource,
} from "@/types/ai-knowledge";

export default function KnowledgeDetailsDrawer({
  source,
  onClose,
  onRetry,
  onToggle,
}: {
  source: KnowledgeSource | null;
  onClose: () => void;
  onRetry: (source: KnowledgeSource) => void;
  onToggle: (source: KnowledgeSource) => void;
}) {
  useEffect(() => {
    if (!source) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [source, onClose]);

  if (!source) return null;

  const isFailed = source.status === "Failed";
  const isDisabled = source.status === "Disabled";
  const progress = source.status === "Indexed"
    ? 100
    : source.status === "Processing"
    ? 68
    : source.status === "Queued"
    ? 20
    : source.status === "Failed"
    ? 46
    : 8;

  const steps: KnowledgeProcessingStep[] = [
    { name: "Document acquisition", detail: "Source added", progress: 100, status: "complete" },
    { name: "Text extraction", detail: "Simulated parser", progress: isFailed ? 46 : progress, status: isFailed ? "failed" : progress > 20 ? "complete" : "queued" },
    { name: "Cleaning", detail: "Removing markup and noise", progress: progress > 45 ? 100 : progress, status: progress > 45 ? "complete" : "queued" },
    { name: "Chunking", detail: `${source.chunkCount} demo chunks`, progress: source.chunkCount ? 100 : progress, status: source.chunkCount ? "complete" : "processing" },
    { name: "Embedding generation", detail: "Simulated vectors", progress: source.status === "Indexed" ? 100 : progress, status: source.status === "Indexed" ? "complete" : "processing" },
    { name: "Vector storage", detail: "Demo vector index", progress: source.status === "Indexed" ? 100 : progress, status: source.status === "Indexed" ? "complete" : "processing" },
    { name: "Retrieval ready", detail: source.status === "Indexed" ? "Available" : "Waiting", progress: source.status === "Indexed" ? 100 : 0, status: source.status === "Indexed" ? "complete" : "queued" },
  ];

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-labelledby="knowledge-details-title">
      <button type="button" className="absolute inset-0 bg-gray-950/30" onClick={onClose} aria-label="Close processing details" />
      <aside className="absolute inset-y-0 right-0 w-full max-w-md overflow-y-auto border-l border-gray-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div className="min-w-0 pr-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">{source.type}</p>
            <h2 id="knowledge-details-title" className="mt-1 truncate text-base font-semibold text-gray-900">{source.name}</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-600" aria-label="Close">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="space-y-5 px-5 py-5">
          {isFailed && source.error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700">
              <p className="font-semibold">Simulated processing error</p>
              <p className="mt-1">{source.error}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-gray-50 p-3"><p className="text-[10px] text-gray-500">Chunks</p><p className="mt-1 text-lg font-bold text-gray-900">{source.chunkCount}</p></div>
            <div className="rounded-xl bg-gray-50 p-3"><p className="text-[10px] text-gray-500">Estimated tokens</p><p className="mt-1 text-lg font-bold text-gray-900">{source.estimatedTokens.toLocaleString()}</p></div>
          </div>

          <div className="rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-gray-700">Overall simulated progress</span>
              <span className="font-semibold text-gray-900">{progress}%</span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-gray-100"><div className="h-full rounded-full bg-green-600" style={{ width: `${progress}%` }} /></div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900">Processing timeline</h3>
            <div className="mt-3 space-y-3">
              {steps.map((step, index) => (
                <div key={step.name} className="flex gap-3">
                  <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                    step.status === "complete" ? "bg-green-700 text-white" : step.status === "failed" ? "bg-red-100 text-red-700" : step.status === "processing" ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-500"
                  }`}>{step.status === "complete" ? "✓" : index + 1}</div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-gray-800">{step.name}</p>
                    <p className="mt-0.5 text-[11px] text-gray-500">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-5 text-amber-800">
            Embeddings, chunking, vector storage, and retrieval status are simulated frontend data.
          </div>

          <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4">
            {isFailed && <Button type="button" size="sm" onClick={() => onRetry(source)}>Retry processing</Button>}
            {source.status === "Processing" && <Button type="button" variant="outline" size="sm" onClick={() => onRetry(source)}>Restart processing</Button>}
            <Button type="button" variant="outline" size="sm" onClick={() => onToggle(source)}>
              {isDisabled ? "Enable source" : "Disable source"}
            </Button>
          </div>
        </div>
      </aside>
    </div>
  );
}
