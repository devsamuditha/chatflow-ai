"use client";

import { useMemo, useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import Button from "@/components/ui/Button";
import KnowledgeSourceDialog from "@/components/ai-training/knowledge/KnowledgeSourceDialog";
import KnowledgeDetailsDrawer from "@/components/ai-training/knowledge/KnowledgeDetailsDrawer";
import ChunkExplorer from "@/components/ai-training/knowledge/ChunkExplorer";
import { useOrganization } from "@/context/OrganizationContext";
import { mockKnowledgeSources, mockKnowledgeChunks } from "@/data/mockAIKnowledge";
import {
  KnowledgeSource,
  KnowledgeSourceStatus,
  KnowledgeSourceType,
} from "@/types/ai-knowledge";

const statusStyles: Record<KnowledgeSourceStatus, string> = {
  Draft: "bg-gray-100 text-gray-700",
  Queued: "bg-blue-50 text-blue-700",
  Processing: "bg-amber-50 text-amber-700",
  Indexed: "bg-green-50 text-green-700",
  Failed: "bg-red-50 text-red-700",
  Disabled: "bg-gray-100 text-gray-500",
};

export default function RAGKnowledgePage() {
  const { activeOrganization } = useOrganization();
  const [sourcesByOrganization, setSourcesByOrganization] = useState<
    Record<string, KnowledgeSource[]>
  >(mockKnowledgeSources);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortNewest, setSortNewest] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editSource, setEditSource] = useState<KnowledgeSource | undefined>();
  const [detailsSourceId, setDetailsSourceId] = useState<string | null>(null);
  const [chunkExplorerOpen, setChunkExplorerOpen] = useState(false);
  const [deleteSource, setDeleteSource] = useState<KnowledgeSource | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const sources = useMemo(
    () =>
      (activeOrganization &&
        sourcesByOrganization[activeOrganization.id]) ||
      [],
    [activeOrganization, sourcesByOrganization]
  );
  const chunks = useMemo(
    () =>
      (activeOrganization &&
        mockKnowledgeChunks[activeOrganization.id]) ||
      [],
    [activeOrganization]
  );
  const detailsSource =
    sources.find((source) => source.id === detailsSourceId) || null;

  const filteredSources = useMemo(() => {
    const filtered = sources.filter((source) => {
      const matchesSearch =
        !search.trim() ||
        source.name.toLowerCase().includes(search.toLowerCase()) ||
        source.location.toLowerCase().includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || source.status === statusFilter;
      const matchesType =
        typeFilter === "all" || source.type === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
    return [...filtered].sort((a, b) =>
      sortNewest
        ? b.dateAdded.localeCompare(a.dateAdded)
        : a.dateAdded.localeCompare(b.dateAdded)
    );
  }, [sources, search, statusFilter, typeFilter, sortNewest]);

  const indexedCount = sources.filter((source) => source.status === "Indexed").length;
  const processingCount = sources.filter(
    (source) => source.status === "Processing" || source.status === "Queued"
  ).length;
  const failedCount = sources.filter((source) => source.status === "Failed").length;
  const totalChunks = sources.reduce((total, source) => total + source.chunkCount, 0);
  const readiness = sources.length
    ? Math.round((indexedCount / sources.length) * 100)
    : 0;

  const updateActiveSources = (
    updater: (previous: KnowledgeSource[]) => KnowledgeSource[]
  ) => {
    if (!activeOrganization) return;
    setSourcesByOrganization((previous) => ({
      ...previous,
      [activeOrganization.id]: updater(previous[activeOrganization.id] || []),
    }));
  };

  const openAddDialog = () => {
    setEditSource(undefined);
    setDialogOpen(true);
  };

  const saveSource = (data: {
    name: string;
    type: KnowledgeSourceType;
    sizeOrUrl: string;
    status: KnowledgeSourceStatus;
  }) => {
    if (!activeOrganization) return;
    if (editSource) {
      updateActiveSources((previous) =>
        previous.map((source) =>
          source.id === editSource.id
            ? {
                ...source,
                name: data.name,
                type: data.type,
                sizeOrUrl: data.sizeOrUrl,
                lastUpdated: "Just now",
              }
            : source
        )
      );
      setFeedback(`${data.name} was updated.`);
    } else {
      const newSource: KnowledgeSource = {
        id: `ks-${activeOrganization.id}-${Date.now()}`,
        organizationId: activeOrganization.id,
        name: data.name,
        type: data.type,
        location: data.sizeOrUrl,
        sizeOrUrl: data.sizeOrUrl,
        dateAdded: "Today",
        lastUpdated: "Just now",
        status: data.status,
        chunkCount: 0,
        indexingStatus: "Not indexed",
        estimatedTokens: 0,
      };
      updateActiveSources((previous) => [newSource, ...previous]);
      setFeedback(`${data.name} was added and queued for simulated processing.`);
    }
    setDialogOpen(false);
    setEditSource(undefined);
  };

  const retrySource = (source: KnowledgeSource) => {
    updateActiveSources((previous) =>
      previous.map((item) =>
        item.id === source.id
          ? {
              ...item,
              status: "Processing",
              indexingStatus: "Indexing",
              error: undefined,
            }
          : item
      )
    );
    setFeedback(`Retrying ${source.name} with simulated processing.`);
    window.setTimeout(() => {
      updateActiveSources((previous) =>
        previous.map((item) =>
          item.id === source.id
            ? {
                ...item,
                status: "Indexed",
                indexingStatus: "Indexed",
                chunkCount: item.chunkCount || 42,
                estimatedTokens: item.estimatedTokens || 9200,
              }
            : item
        )
      );
      setFeedback(`${source.name} completed simulated processing.`);
    }, 900);
  };

  const toggleSource = (source: KnowledgeSource) => {
    updateActiveSources((previous) =>
      previous.map((item) =>
        item.id === source.id
          ? {
              ...item,
              status: item.status === "Disabled" ? "Indexed" : "Disabled",
              indexingStatus:
                item.status === "Disabled" ? "Indexed" : item.indexingStatus,
            }
          : item
      )
    );
    setFeedback(
      source.status === "Disabled"
        ? `${source.name} was enabled.`
        : `${source.name} was disabled.`
    );
  };

  const confirmDelete = () => {
    if (!deleteSource) return;
    updateActiveSources((previous) =>
      previous.filter((source) => source.id !== deleteSource.id)
    );
    setFeedback(`${deleteSource.name} was removed from this organization.`);
    setDeleteSource(null);
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        {feedback && (
          <div role="status" className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback(null)} className="rounded p-1 text-xs font-semibold hover:bg-green-100" aria-label="Dismiss notification">Dismiss</button>
          </div>
        )}

        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-green-700">{activeOrganization?.name}</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900">RAG Knowledge</h1>
            <p className="mt-1 text-sm text-gray-500">Manage the information available to this organization&apos;s simulated AI assistant.</p>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setChunkExplorerOpen(true)}>Explore chunks</Button>
            <Button type="button" onClick={openAddDialog}>
              <span className="mr-1.5" aria-hidden="true">+</span>
              Add knowledge
            </Button>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {[
            ["Sources", sources.length],
            ["Indexed", indexedCount],
            ["Processing", processingCount],
            ["Failed", failedCount],
            ["Chunks", totalChunks],
            ["Readiness", `${readiness}%`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-gray-200 bg-white px-4 py-3">
              <p className="text-[10px] font-medium text-gray-500">{label}</p>
              <p className="mt-1 text-xl font-bold text-gray-900">{value}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search knowledge sources"
              className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-green-600 focus:outline-none"
            />
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-xs text-gray-600" aria-label="Filter by status">
              <option value="all">All statuses</option>
              {(["Draft", "Queued", "Processing", "Indexed", "Failed", "Disabled"] as KnowledgeSourceStatus[]).map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
            <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-xs text-gray-600" aria-label="Filter by source type">
              <option value="all">All types</option>
              {(["PDF", "DOCX", "TXT", "CSV", "Website URL", "Website Sitemap", "Manual Article", "FAQ"] as KnowledgeSourceType[]).map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
            <button type="button" onClick={() => setSortNewest((current) => !current)} className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50">
              {sortNewest ? "Newest first" : "Oldest first"}
            </button>
          </div>

          {filteredSources.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm font-semibold text-gray-700">No knowledge sources</p>
              <p className="mt-1 text-xs text-gray-500">Add the first source or adjust the filters.</p>
              <Button type="button" variant="outline" className="mt-4" onClick={openAddDialog}>Add knowledge</Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead className="border-b border-gray-100 bg-gray-50/60 text-[10px] uppercase tracking-wider text-gray-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Source</th>
                    <th className="px-4 py-3 font-semibold">Type</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Chunks</th>
                    <th className="px-4 py-3 font-semibold">Updated</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredSources.map((source) => (
                    <tr key={source.id} className="text-xs transition-colors hover:bg-gray-50/60">
                      <td className="px-4 py-3">
                        <button type="button" onClick={() => setDetailsSourceId(source.id)} className="max-w-[260px] text-left font-semibold text-gray-900 hover:text-green-700">{source.name}</button>
                        <p className="mt-1 max-w-[260px] truncate text-[10px] text-gray-400">{source.location}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{source.type}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${statusStyles[source.status]}`}>{source.status}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-700">{source.chunkCount}</td>
                      <td className="px-4 py-3 text-gray-500">{source.lastUpdated}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button type="button" onClick={() => setDetailsSourceId(source.id)} className="rounded-md px-2 py-1.5 font-medium text-green-700 hover:bg-green-50">Details</button>
                          <button type="button" onClick={() => { setEditSource(source); setDialogOpen(true); }} className="rounded-md px-2 py-1.5 font-medium text-gray-600 hover:bg-gray-100">Edit</button>
                          <button type="button" onClick={() => toggleSource(source)} className="rounded-md px-2 py-1.5 font-medium text-gray-600 hover:bg-gray-100">{source.status === "Disabled" ? "Enable" : "Disable"}</button>
                          <button type="button" onClick={() => setDeleteSource(source)} className="rounded-md px-2 py-1.5 font-medium text-red-600 hover:bg-red-50">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <KnowledgeSourceDialog
        key={`${dialogOpen}-${editSource?.id || "new"}`}
        open={dialogOpen}
        initialSource={editSource}
        onClose={() => { setDialogOpen(false); setEditSource(undefined); }}
        onSave={saveSource}
      />

      <KnowledgeDetailsDrawer
        source={detailsSource}
        onClose={() => setDetailsSourceId(null)}
        onRetry={retrySource}
        onToggle={toggleSource}
      />

      {chunkExplorerOpen && (
        <ChunkExplorer chunks={chunks} onClose={() => setChunkExplorerOpen(false)} />
      )}

      {deleteSource && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="delete-source-title">
          <button type="button" className="absolute inset-0 bg-gray-950/40" onClick={() => setDeleteSource(null)} aria-label="Close delete confirmation" />
          <div className="relative w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-xl">
            <h2 id="delete-source-title" className="text-lg font-semibold text-gray-900">Delete knowledge source?</h2>
            <p className="mt-2 text-sm leading-6 text-gray-600">Remove <strong>{deleteSource.name}</strong> from this organization. This is a frontend demo and does not delete real vector data.</p>
            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDeleteSource(null)}>Cancel</Button>
              <Button type="button" className="bg-red-600 hover:bg-red-700 focus:ring-red-600" onClick={confirmDelete}>Delete source</Button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
