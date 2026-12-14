"use client";

import { useMemo, useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import Button from "@/components/ui/Button";
import DatasetWizard from "@/components/ai-training/datasets/DatasetWizard";
import { useOrganization } from "@/context/OrganizationContext";
import { mockTrainingDatasets } from "@/data/mockAIDatasets";
import {
  DatasetValidationResult,
  TrainingDataset,
  TrainingDatasetCategory,
  TrainingDatasetStatus,
  TrainingExample,
} from "@/types/ai-datasets";

const statusStyles: Record<TrainingDatasetStatus, string> = {
  Draft: "bg-gray-100 text-gray-700",
  Preparing: "bg-blue-50 text-blue-700",
  Validating: "bg-amber-50 text-amber-700",
  Ready: "bg-green-50 text-green-700",
  Failed: "bg-red-50 text-red-700",
};

export default function TrainingDatasetsPage() {
  const { activeOrganization } = useOrganization();
  const [datasetsByOrganization, setDatasetsByOrganization] = useState<
    Record<string, TrainingDataset[]>
  >(mockTrainingDatasets);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [wizardOpen, setWizardOpen] = useState(false);
  const [editDataset, setEditDataset] = useState<TrainingDataset | undefined>();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [exampleSearch, setExampleSearch] = useState("");
  const [deleteDataset, setDeleteDataset] = useState<TrainingDataset | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const datasets = useMemo(
    () =>
      (activeOrganization &&
        datasetsByOrganization[activeOrganization.id]) ||
      [],
    [activeOrganization, datasetsByOrganization]
  );

  const filteredDatasets = useMemo(
    () =>
      datasets.filter((dataset) => {
        const matchesSearch =
          !search.trim() ||
          dataset.name.toLowerCase().includes(search.toLowerCase()) ||
          dataset.description.toLowerCase().includes(search.toLowerCase());
        const matchesStatus =
          statusFilter === "all" || dataset.status === statusFilter;
        const matchesCategory =
          categoryFilter === "all" || dataset.category === categoryFilter;
        return matchesSearch && matchesStatus && matchesCategory;
      }),
    [datasets, search, statusFilter, categoryFilter]
  );

  const selectedDataset =
    datasets.find((dataset) => dataset.id === selectedId) || null;

  const readyCount = datasets.filter((dataset) => dataset.status === "Ready").length;
  const draftCount = datasets.filter((dataset) => dataset.status === "Draft").length;
  const totalExamples = datasets.reduce(
    (total, dataset) => total + dataset.examples.length,
    0
  );

  const updateActiveDatasets = (
    updater: (previous: TrainingDataset[]) => TrainingDataset[]
  ) => {
    if (!activeOrganization) return;
    setDatasetsByOrganization((previous) => ({
      ...previous,
      [activeOrganization.id]: updater(previous[activeOrganization.id] || []),
    }));
  };

  const openCreate = () => {
    setEditDataset(undefined);
    setWizardOpen(true);
  };

  const openEdit = (dataset: TrainingDataset) => {
    setEditDataset(dataset);
    setWizardOpen(true);
  };

  const saveDataset = (data: {
    name: string;
    description: string;
    category: TrainingDatasetCategory;
    purpose: string;
    status: TrainingDatasetStatus;
    examples: TrainingExample[];
    validation: DatasetValidationResult;
  }) => {
    if (!activeOrganization) return;
    if (editDataset) {
      updateActiveDatasets((previous) =>
        previous.map((dataset) =>
          dataset.id === editDataset.id
            ? {
                ...dataset,
                ...data,
                updatedDate: "Just now",
              }
            : dataset
        )
      );
      setFeedback(`${data.name} was updated.`);
    } else {
      const dataset: TrainingDataset = {
        id: `dataset-${activeOrganization.id}-${Date.now()}`,
        organizationId: activeOrganization.id,
        name: data.name,
        description: data.description,
        category: data.category,
        purpose: data.purpose,
        status: data.status,
        createdDate: "Today",
        updatedDate: "Just now",
        examples: data.examples,
        validation: data.validation,
      };
      updateActiveDatasets((previous) => [dataset, ...previous]);
      setFeedback(`${data.name} was saved as ${data.status}.`);
    }
    setWizardOpen(false);
    setEditDataset(undefined);
  };

  const validateDataset = (dataset: TrainingDataset) => {
    updateActiveDatasets((previous) =>
      previous.map((item) =>
        item.id === dataset.id
          ? { ...item, status: "Validating", updatedDate: "Just now" }
          : item
      )
    );
    setFeedback(`Validating ${dataset.name} with simulated checks.`);
    window.setTimeout(() => {
      updateActiveDatasets((previous) =>
        previous.map((item) => {
          if (item.id !== dataset.id) return item;
          const missingResponses = item.examples.filter(
            (example) => !example.idealResponse.trim()
          ).length;
          const invalidExamples = item.examples.filter(
            (example) =>
              !example.question.trim() ||
              !example.idealResponse.trim() ||
              example.idealResponse.trim().length < 12
          ).length;
          const duplicateExamples = item.examples.filter((example, index, all) =>
            all.some(
              (other, otherIndex) =>
                otherIndex !== index &&
                other.question.trim().toLowerCase() ===
                  example.question.trim().toLowerCase()
            )
          ).length;
          const warnings: string[] = [];
          if (missingResponses) warnings.push("Missing responses detected.");
          if (duplicateExamples) warnings.push("Duplicate questions detected.");
          if (invalidExamples) warnings.push("Invalid examples detected.");
          const estimatedTokens = item.examples.reduce(
            (total, example) =>
              total +
              Math.ceil(
                `${example.question} ${example.idealResponse}`.split(/\s+/).length *
                  1.35
              ),
            0
          );
          const validation: DatasetValidationResult = {
            missingResponses,
            duplicateExamples,
            invalidExamples,
            estimatedTokens,
            warnings,
          };
          return {
            ...item,
            status:
              invalidExamples || duplicateExamples || missingResponses
                ? "Failed"
                : "Ready",
            validation,
          };
        })
      );
      setFeedback(`${dataset.name} completed simulated validation.`);
    }, 900);
  };

  const exportDataset = (dataset: TrainingDataset) => {
    const content = JSON.stringify(dataset, null, 2);
    const blob = new Blob([content], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${dataset.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-demo.json`;
    link.click();
    URL.revokeObjectURL(url);
    setFeedback(`${dataset.name} was exported as a frontend demo JSON file.`);
  };

  const duplicateExample = (dataset: TrainingDataset, example: TrainingExample) => {
    updateActiveDatasets((previous) =>
      previous.map((item) =>
        item.id === dataset.id
          ? {
              ...item,
              updatedDate: "Just now",
              examples: [
                ...item.examples,
                {
                  ...example,
                  id: `example-${Date.now()}`,
                  question: `${example.question} (copy)`,
                },
              ],
            }
          : item
      )
    );
  };

  const deleteExample = (dataset: TrainingDataset, exampleId: string) => {
    updateActiveDatasets((previous) =>
      previous.map((item) =>
        item.id === dataset.id
          ? {
              ...item,
              updatedDate: "Just now",
              examples: item.examples.filter((example) => example.id !== exampleId),
            }
          : item
      )
    );
  };

  const confirmDelete = () => {
    if (!deleteDataset) return;
    updateActiveDatasets((previous) =>
      previous.filter((dataset) => dataset.id !== deleteDataset.id)
    );
    if (selectedId === deleteDataset.id) setSelectedId(null);
    setFeedback(`${deleteDataset.name} was deleted.`);
    setDeleteDataset(null);
  };

  const filteredExamples =
    selectedDataset?.examples.filter(
      (example) =>
        !exampleSearch.trim() ||
        example.question.toLowerCase().includes(exampleSearch.toLowerCase()) ||
        example.idealResponse.toLowerCase().includes(exampleSearch.toLowerCase())
    ) || [];

  return (
    <DashboardShell>
      <div className="space-y-6">
        {feedback && (
          <div role="status" className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback(null)} className="text-xs font-semibold" aria-label="Dismiss notification">Dismiss</button>
          </div>
        )}

        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-green-700">{activeOrganization?.name}</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900">Training Datasets</h1>
            <p className="mt-1 text-sm text-gray-500">Prepare organization-specific examples for future fine-tuning demonstrations.</p>
          </div>
          <Button type="button" onClick={openCreate}>
            <span className="mr-1.5" aria-hidden="true">+</span>
            Create dataset
          </Button>
        </section>

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Total datasets", datasets.length],
            ["Ready", readyCount],
            ["Draft", draftCount],
            ["Training examples", totalExamples],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-gray-200 bg-white px-4 py-3">
              <p className="text-[10px] text-gray-500">{label}</p>
              <p className="mt-1 text-xl font-bold text-gray-900">{value}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row">
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search datasets" className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-green-600 focus:outline-none" />
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-xs text-gray-600" aria-label="Filter by dataset status">
              <option value="all">All statuses</option>
              {(["Draft", "Preparing", "Validating", "Ready", "Failed"] as TrainingDatasetStatus[]).map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-xs text-gray-600" aria-label="Filter by dataset category">
              <option value="all">All categories</option>
              {(["Customer Support", "Sales Conversations", "FAQ Responses", "Business-Specific Responses", "Custom Dataset"] as TrainingDatasetCategory[]).map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </div>

          {filteredDatasets.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm font-semibold text-gray-700">No training datasets</p>
              <p className="mt-1 text-xs text-gray-500">Create a dataset or adjust the filters.</p>
              <Button type="button" variant="outline" className="mt-4" onClick={openCreate}>Create dataset</Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead className="border-b border-gray-100 bg-gray-50/60 text-[10px] uppercase tracking-wider text-gray-400">
                  <tr>
                    <th className="px-4 py-3">Dataset</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Examples</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Updated</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredDatasets.map((dataset) => (
                    <tr key={dataset.id} className="text-xs hover:bg-gray-50/60">
                      <td className="px-4 py-3">
                        <button type="button" onClick={() => setSelectedId(dataset.id)} className="text-left font-semibold text-gray-900 hover:text-green-700">{dataset.name}</button>
                        <p className="mt-1 max-w-[260px] truncate text-[10px] text-gray-400">{dataset.description}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{dataset.category}</td>
                      <td className="px-4 py-3 font-semibold text-gray-700">{dataset.examples.length}</td>
                      <td className="px-4 py-3"><span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${statusStyles[dataset.status]}`}>{dataset.status}</span></td>
                      <td className="px-4 py-3 text-gray-500">{dataset.updatedDate}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button type="button" onClick={() => setSelectedId(dataset.id)} className="rounded px-2 py-1.5 font-medium text-green-700 hover:bg-green-50">View</button>
                          <button type="button" onClick={() => openEdit(dataset)} className="rounded px-2 py-1.5 font-medium text-gray-600 hover:bg-gray-100">Edit</button>
                          <button type="button" onClick={() => validateDataset(dataset)} className="rounded px-2 py-1.5 font-medium text-gray-600 hover:bg-gray-100">Validate</button>
                          <button type="button" onClick={() => exportDataset(dataset)} className="rounded px-2 py-1.5 font-medium text-gray-600 hover:bg-gray-100">Export</button>
                          <button type="button" onClick={() => setDeleteDataset(dataset)} className="rounded px-2 py-1.5 font-medium text-red-600 hover:bg-red-50">Delete</button>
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

      <DatasetWizard
        key={`${wizardOpen}-${editDataset?.id || "new"}`}
        open={wizardOpen}
        initialDataset={editDataset}
        onClose={() => { setWizardOpen(false); setEditDataset(undefined); }}
        onSave={saveDataset}
      />

      {selectedDataset && (
        <div className="fixed inset-0 z-[65]" role="dialog" aria-modal="true" aria-labelledby="dataset-details-title">
          <button type="button" className="absolute inset-0 bg-gray-950/30" onClick={() => setSelectedId(null)} aria-label="Close dataset details" />
          <aside className="absolute inset-y-0 right-0 w-full max-w-3xl overflow-y-auto border-l border-gray-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-green-700">{selectedDataset.category}</p>
                <h2 id="dataset-details-title" className="mt-1 text-lg font-semibold text-gray-900">{selectedDataset.name}</h2>
              </div>
              <button type="button" onClick={() => setSelectedId(null)} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100" aria-label="Close">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="space-y-5 px-5 py-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl bg-gray-50 p-3"><p className="text-[10px] text-gray-500">Examples</p><p className="mt-1 text-lg font-bold">{selectedDataset.examples.length}</p></div>
                <div className="rounded-xl bg-gray-50 p-3"><p className="text-[10px] text-gray-500">Status</p><p className="mt-1 text-sm font-bold">{selectedDataset.status}</p></div>
                <div className="rounded-xl bg-gray-50 p-3"><p className="text-[10px] text-gray-500">Invalid</p><p className="mt-1 text-lg font-bold">{selectedDataset.validation?.invalidExamples || 0}</p></div>
                <div className="rounded-xl bg-gray-50 p-3"><p className="text-[10px] text-gray-500">Est. tokens</p><p className="mt-1 text-lg font-bold">{selectedDataset.validation?.estimatedTokens.toLocaleString() || 0}</p></div>
              </div>
              <p className="text-sm leading-6 text-gray-600">{selectedDataset.description}</p>
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" onClick={() => openEdit(selectedDataset)}>Edit examples</Button>
                <Button type="button" variant="outline" size="sm" onClick={() => validateDataset(selectedDataset)}>Validate dataset</Button>
                <Button type="button" variant="outline" size="sm" onClick={() => exportDataset(selectedDataset)}>Export demo</Button>
              </div>
              {selectedDataset.validation?.warnings.length ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                  {selectedDataset.validation.warnings.map((warning) => <p key={warning} className="text-xs text-amber-800">{warning}</p>)}
                </div>
              ) : null}
              <div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <h3 className="text-sm font-semibold text-gray-900">Training examples</h3>
                  <input type="search" value={exampleSearch} onChange={(event) => setExampleSearch(event.target.value)} placeholder="Search examples" className="rounded-lg border border-gray-300 px-3 py-2 text-xs focus:border-green-600 focus:outline-none" />
                </div>
                {filteredExamples.length === 0 ? (
                  <p className="py-10 text-center text-xs text-gray-500">No examples match your search.</p>
                ) : (
                  <div className="mt-3 divide-y divide-gray-100 border-y border-gray-100">
                    {filteredExamples.map((example) => (
                      <div key={example.id} className="py-4">
                        <p className="text-xs font-semibold text-gray-900">{example.question}</p>
                        <p className="mt-1.5 text-xs leading-5 text-gray-600">{example.idealResponse}</p>
                        {example.systemInstruction && <p className="mt-2 text-[10px] text-gray-400">System: {example.systemInstruction}</p>}
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex gap-1">{example.tags.map((tag) => <span key={tag} className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-600">{tag}</span>)}</div>
                          <div className="flex gap-1">
                            <button type="button" onClick={() => duplicateExample(selectedDataset, example)} className="rounded px-2 py-1 text-[10px] font-semibold text-gray-600 hover:bg-gray-100">Duplicate</button>
                            <button type="button" onClick={() => deleteExample(selectedDataset, example.id)} className="rounded px-2 py-1 text-[10px] font-semibold text-red-600 hover:bg-red-50">Delete</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}

      {deleteDataset && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="delete-dataset-title">
          <button type="button" className="absolute inset-0 bg-gray-950/40" onClick={() => setDeleteDataset(null)} aria-label="Close delete confirmation" />
          <div className="relative w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-xl">
            <h2 id="delete-dataset-title" className="text-lg font-semibold text-gray-900">Delete dataset?</h2>
            <p className="mt-2 text-sm leading-6 text-gray-600">Remove <strong>{deleteDataset.name}</strong> and its mock examples from this organization.</p>
            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDeleteDataset(null)}>Cancel</Button>
              <Button type="button" className="bg-red-600 hover:bg-red-700 focus:ring-red-600" onClick={confirmDelete}>Delete dataset</Button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
