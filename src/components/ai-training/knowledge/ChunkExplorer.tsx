"use client";

import { useMemo, useState } from "react";
import { KnowledgeChunk } from "@/types/ai-knowledge";

export default function ChunkExplorer({
  chunks,
  onClose,
}: {
  chunks: KnowledgeChunk[];
  onClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [selectedChunk, setSelectedChunk] = useState<KnowledgeChunk | null>(null);

  const sourceNames = Array.from(new Set(chunks.map((chunk) => chunk.sourceName)));
  const filtered = useMemo(
    () =>
      chunks.filter((chunk) => {
        const matchesSearch =
          !search.trim() ||
          chunk.content.toLowerCase().includes(search.toLowerCase()) ||
          chunk.id.toLowerCase().includes(search.toLowerCase());
        const matchesSource =
          sourceFilter === "all" || chunk.sourceName === sourceFilter;
        return matchesSearch && matchesSource;
      }),
    [chunks, search, sourceFilter]
  );

  return (
    <div className="fixed inset-0 z-[65] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="chunk-explorer-title">
      <button type="button" className="absolute inset-0 bg-gray-950/40" onClick={onClose} aria-label="Close chunk explorer" />
      <div className="relative flex max-h-[85vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h2 id="chunk-explorer-title" className="text-lg font-semibold text-gray-900">Knowledge Chunks Explorer</h2>
            <p className="mt-1 text-xs text-gray-500">Simulated text chunks and metadata used for RAG retrieval.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700" aria-label="Close">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search chunk content or ID"
            className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-green-600 focus:outline-none"
          />
          <select value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600" aria-label="Filter chunks by source">
            <option value="all">All sources</option>
            {sourceNames.map((sourceName) => <option key={sourceName} value={sourceName}>{sourceName}</option>)}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm font-medium text-gray-700">No chunks found</p>
            <p className="mt-1 text-xs text-gray-500">Try clearing the search or source filter.</p>
          </div>
        ) : (
          <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden md:grid-cols-[1fr_320px]">
            <div className="overflow-y-auto divide-y divide-gray-100">
              {filtered.map((chunk) => (
                <button
                  key={chunk.id}
                  type="button"
                  onClick={() => setSelectedChunk(chunk)}
                  className={`w-full px-5 py-4 text-left transition-colors ${selectedChunk?.id === chunk.id ? "bg-green-50" : "hover:bg-gray-50"}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[10px] font-semibold text-green-700">{chunk.id}</span>
                    <span className="text-[10px] text-gray-400">{chunk.tokenCount} tokens</span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-gray-700">{chunk.content}</p>
                  <p className="mt-2 text-[10px] text-gray-400">{chunk.sourceName}</p>
                </button>
              ))}
            </div>
            <aside className="hidden border-l border-gray-100 p-5 md:block">
              {selectedChunk ? (
                <div>
                  <p className="font-mono text-[10px] font-semibold text-green-700">{selectedChunk.id}</p>
                  <h3 className="mt-2 text-sm font-semibold text-gray-900">{selectedChunk.sourceName}</h3>
                  <p className="mt-3 text-xs leading-6 text-gray-700">{selectedChunk.content}</p>
                  <dl className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-xs">
                    <div className="flex justify-between"><dt className="text-gray-400">Tokens</dt><dd className="font-medium text-gray-700">{selectedChunk.tokenCount}</dd></div>
                    <div className="flex justify-between"><dt className="text-gray-400">Created</dt><dd className="font-medium text-gray-700">{selectedChunk.createdDate}</dd></div>
                    {Object.entries(selectedChunk.metadata).map(([key, value]) => (
                      <div key={key} className="flex justify-between gap-2"><dt className="text-gray-400">{key}</dt><dd className="text-right font-medium text-gray-700">{value}</dd></div>
                    ))}
                  </dl>
                </div>
              ) : (
                <div className="py-12 text-center text-xs text-gray-400">Select a chunk to inspect it.</div>
              )}
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
