"use client";

import { useMemo, useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import Button from "@/components/ui/Button";
import ExperimentWizard from "@/components/ai-training/fine-tuning/ExperimentWizard";
import ExperimentDetailsDrawer from "@/components/ai-training/fine-tuning/ExperimentDetailsDrawer";
import { useOrganization } from "@/context/OrganizationContext";
import { mockTrainingDatasets } from "@/data/mockAIDatasets";
import {
  mockBaseModels,
  mockFineTuningExperiments,
} from "@/data/mockAIFineTuning";
import {
  FineTuningConfiguration,
  FineTuningExperiment,
  FineTuningExperimentStatus,
} from "@/types/ai-finetuning";

const statusStyles: Record<FineTuningExperimentStatus, string> = {
  Draft: "bg-gray-100 text-gray-700",
  Queued: "bg-blue-50 text-blue-700",
  Running: "bg-amber-50 text-amber-700",
  Completed: "bg-green-50 text-green-700",
  Failed: "bg-red-50 text-red-700",
  Cancelled: "bg-gray-100 text-gray-500",
};

export default function FineTuningPage() {
  const { activeOrganization } = useOrganization();
  const [experimentsByOrganization, setExperimentsByOrganization] = useState<
    Record<string, FineTuningExperiment[]>
  >(mockFineTuningExperiments);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [wizardOpen, setWizardOpen] = useState(false);
  const [editExperiment, setEditExperiment] = useState<FineTuningExperiment | undefined>();
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [deleteExperiment, setDeleteExperiment] = useState<FineTuningExperiment | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const experiments = useMemo(
    () =>
      (activeOrganization &&
        experimentsByOrganization[activeOrganization.id]) ||
      [],
    [activeOrganization, experimentsByOrganization]
  );

  const readyDatasets = useMemo(
    () =>
      ((activeOrganization &&
        mockTrainingDatasets[activeOrganization.id]) ||
        []).filter((dataset) => dataset.status === "Ready"),
    [activeOrganization]
  );

  const filteredExperiments = useMemo(
    () =>
      experiments.filter((experiment) => {
        const matchesSearch =
          !search.trim() ||
          experiment.name.toLowerCase().includes(search.toLowerCase()) ||
          experiment.datasetName.toLowerCase().includes(search.toLowerCase()) ||
          experiment.baseModelName.toLowerCase().includes(search.toLowerCase());
        const matchesStatus =
          statusFilter === "all" || experiment.status === statusFilter;
        return matchesSearch && matchesStatus;
      }),
    [experiments, search, statusFilter]
  );

  const selectedExperiment =
    experiments.find((experiment) => experiment.id === detailsId) || null;

  const updateActiveExperiments = (
    updater: (previous: FineTuningExperiment[]) => FineTuningExperiment[]
  ) => {
    if (!activeOrganization) return;
    setExperimentsByOrganization((previous) => ({
      ...previous,
      [activeOrganization.id]: updater(previous[activeOrganization.id] || []),
    }));
  };

  const openCreate = () => {
    setEditExperiment(undefined);
    setWizardOpen(true);
  };

  const saveExperiment = (data: {
    name: string;
    description: string;
    purpose: string;
    datasetId: string;
    datasetName: string;
    baseModelId: string;
    baseModelName: string;
    status: FineTuningExperimentStatus;
    configuration: FineTuningConfiguration;
  }) => {
    if (!activeOrganization) return;

    if (editExperiment) {
      updateActiveExperiments((previous) =>
        previous.map((experiment) =>
          experiment.id === editExperiment.id
            ? {
                ...experiment,
                ...data,
                createdDate: "Just now",
                progress: 0,
                logs: [
                  { timestamp: "Just now", level: "info", message: "Draft configuration updated." },
                ],
              }
            : experiment
        )
      );
      setFeedback(`${data.name} draft was updated.`);
    } else {
      const experiment: FineTuningExperiment = {
        id: `ft-${activeOrganization.id}-${Date.now()}`,
        organizationId: activeOrganization.id,
        name: data.name,
        description: data.description,
        purpose: data.purpose,
        datasetId: data.datasetId,
        datasetName: data.datasetName,
        baseModelId: data.baseModelId,
        baseModelName: data.baseModelName,
        status: data.status,
        createdDate: "Today",
        progress: data.status === "Queued" ? 8 : 0,
        configuration: data.configuration,
        logs:
          data.status === "Queued"
            ? [
                { timestamp: "Just now", level: "info", message: "Experiment queued for simulated training." },
                { timestamp: "Just now", level: "info", message: "Waiting for demo worker availability." },
              ]
            : [{ timestamp: "Just now", level: "info", message: "Experiment draft created." }],
        metrics: {
          trainingLoss: 0,
          validationLoss: 0,
          responseRelevance: 0,
          instructionFollowing: 0,
          toneConsistency: 0,
          accuracy: 0,
          evaluationScore: 0,
        },
      };
      updateActiveExperiments((previous) => [experiment, ...previous]);
      setFeedback(
        data.status === "Queued"
          ? `${data.name} was queued for simulated training.`
          : `${data.name} was saved as a Draft.`
      );

      if (data.status === "Queued") {
        const experimentId = experiment.id;
        window.setTimeout(() => {
          updateActiveExperiments((previous) =>
            previous.map((item) =>
              item.id === experimentId
                ? {
                    ...item,
                    status: "Running",
                    progress: 36,
                    logs: [
                      ...item.logs,
                      { timestamp: "Just now", level: "success", message: "Simulated training started." },
                    ],
                  }
                : item
            )
          );
        }, 700);
        window.setTimeout(() => {
          updateActiveExperiments((previous) =>
            previous.map((item) =>
              item.id === experimentId
                ? {
                    ...item,
                    status: "Completed",
                    progress: 100,
                    finalModelVersion: `CF-Demo ${Math.floor(Math.random() * 20) + 1}.${Math.floor(Math.random() * 9)}`,
                    logs: [
                      ...item.logs,
                      { timestamp: "Just now", level: "success", message: "Simulated validation completed." },
                      { timestamp: "Just now", level: "success", message: "Generated a demo model version." },
                    ],
                    metrics: {
                      trainingLoss: 0.31,
                      validationLoss: 0.35,
                      responseRelevance: 88,
                      instructionFollowing: 86,
                      toneConsistency: 91,
                      accuracy: 84,
                      evaluationScore: 86.2,
                    },
                  }
                : item
            )
          );
          setFeedback(`${data.name} completed with simulated demo metrics.`);
        }, 1800);
      }
    }
    setWizardOpen(false);
    setEditExperiment(undefined);
  };

  const cancelExperiment = (experiment: FineTuningExperiment) => {
    updateActiveExperiments((previous) =>
      previous.map((item) =>
        item.id === experiment.id
          ? {
              ...item,
              status: "Cancelled",
              logs: [
                ...item.logs,
                { timestamp: "Just now", level: "warning", message: "Running simulation cancelled by user." },
              ],
            }
          : item
      )
    );
    setFeedback(`${experiment.name} was cancelled.`);
  };

  const retryExperiment = (experiment: FineTuningExperiment) => {
    updateActiveExperiments((previous) =>
      previous.map((item) =>
        item.id === experiment.id
          ? {
              ...item,
              status: "Running",
              progress: 20,
              logs: [
                ...item.logs,
                { timestamp: "Just now", level: "info", message: "Failed experiment retried in demo mode." },
              ],
            }
          : item
      )
    );
    setFeedback(`Retrying ${experiment.name}.`);
  };

  const confirmDelete = () => {
    if (!deleteExperiment) return;
    updateActiveExperiments((previous) =>
      previous.filter((experiment) => experiment.id !== deleteExperiment.id)
    );
    if (detailsId === deleteExperiment.id) setDetailsId(null);
    setFeedback(`${deleteExperiment.name} was deleted.`);
    setDeleteExperiment(null);
  };

  const completedCount = experiments.filter((item) => item.status === "Completed").length;
  const runningCount = experiments.filter((item) => item.status === "Running" || item.status === "Queued").length;
  const failedCount = experiments.filter((item) => item.status === "Failed").length;
  const latestVersion =
    [...experiments]
      .reverse()
      .find((item) => item.finalModelVersion)?.finalModelVersion || "No demo version";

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
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900">Fine-Tuning</h1>
            <p className="mt-1 text-sm text-gray-500">Create and compare clearly labeled simulated model customization experiments.</p>
          </div>
          <Button type="button" onClick={openCreate}>Create experiment</Button>
        </section>

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {[
            ["Total experiments", experiments.length],
            ["Completed", completedCount],
            ["Running", runningCount],
            ["Failed", failedCount],
            ["Latest model version", latestVersion],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-gray-200 bg-white px-4 py-3">
              <p className="text-[10px] text-gray-500">{label}</p>
              <p className="mt-1 truncate text-lg font-bold text-gray-900">{value}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row">
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search experiments" className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-green-600 focus:outline-none" />
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-xs text-gray-600" aria-label="Filter experiments by status">
              <option value="all">All statuses</option>
              {(["Draft", "Queued", "Running", "Completed", "Failed", "Cancelled"] as FineTuningExperimentStatus[]).map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </div>

          {filteredExperiments.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm font-semibold text-gray-700">No fine-tuning experiments</p>
              <p className="mt-1 text-xs text-gray-500">Create a demo experiment or adjust the filters.</p>
              <Button type="button" variant="outline" className="mt-4" onClick={openCreate}>Create experiment</Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left">
                <thead className="border-b border-gray-100 bg-gray-50/60 text-[10px] uppercase tracking-wider text-gray-400">
                  <tr>
                    <th className="px-4 py-3">Experiment</th>
                    <th className="px-4 py-3">Dataset</th>
                    <th className="px-4 py-3">Base model</th>
                    <th className="px-4 py-3">Progress</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredExperiments.map((experiment) => (
                    <tr key={experiment.id} className="text-xs hover:bg-gray-50/60">
                      <td className="px-4 py-3">
                        <button type="button" onClick={() => setDetailsId(experiment.id)} className="font-semibold text-gray-900 hover:text-green-700">{experiment.name}</button>
                        <p className="mt-1 text-[10px] text-gray-400">{experiment.createdDate}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{experiment.datasetName}</td>
                      <td className="px-4 py-3 text-gray-600">{experiment.baseModelName}</td>
                      <td className="px-4 py-3">
                        <div className="w-24">
                          <div className="mb-1 flex justify-between text-[10px] text-gray-400"><span>Demo</span><span>{experiment.progress}%</span></div>
                          <div className="h-1.5 rounded-full bg-gray-100"><div className="h-full rounded-full bg-green-600" style={{ width: `${experiment.progress}%` }} /></div>
                        </div>
                      </td>
                      <td className="px-4 py-3"><span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${statusStyles[experiment.status]}`}>{experiment.status}</span></td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button type="button" onClick={() => setDetailsId(experiment.id)} className="rounded px-2 py-1.5 font-medium text-green-700 hover:bg-green-50">View</button>
                          {experiment.status === "Draft" && <button type="button" onClick={() => { setEditExperiment(experiment); setWizardOpen(true); }} className="rounded px-2 py-1.5 font-medium text-gray-600 hover:bg-gray-100">Edit</button>}
                          {(experiment.status === "Running" || experiment.status === "Queued") && <button type="button" onClick={() => cancelExperiment(experiment)} className="rounded px-2 py-1.5 font-medium text-amber-700 hover:bg-amber-50">Cancel</button>}
                          {experiment.status === "Failed" && <button type="button" onClick={() => retryExperiment(experiment)} className="rounded px-2 py-1.5 font-medium text-green-700 hover:bg-green-50">Retry</button>}
                          <button type="button" onClick={() => setDeleteExperiment(experiment)} className="rounded px-2 py-1.5 font-medium text-red-600 hover:bg-red-50">Delete</button>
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

      <ExperimentWizard
        key={`${wizardOpen}-${editExperiment?.id || "new"}`}
        open={wizardOpen}
        readyDatasets={readyDatasets}
        models={mockBaseModels}
        initialExperiment={
          editExperiment
            ? {
                id: editExperiment.id,
                name: editExperiment.name,
                description: editExperiment.description,
                purpose: editExperiment.purpose,
              }
            : undefined
        }
        onClose={() => { setWizardOpen(false); setEditExperiment(undefined); }}
        onSave={saveExperiment}
      />

      <ExperimentDetailsDrawer experiment={selectedExperiment} onClose={() => setDetailsId(null)} />

      {deleteExperiment && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="delete-experiment-title">
          <button type="button" className="absolute inset-0 bg-gray-950/40" onClick={() => setDeleteExperiment(null)} aria-label="Close delete confirmation" />
          <div className="relative w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-xl">
            <h2 id="delete-experiment-title" className="text-lg font-semibold text-gray-900">Delete experiment?</h2>
            <p className="mt-2 text-sm leading-6 text-gray-600">Remove <strong>{deleteExperiment.name}</strong> and its simulated logs and metrics.</p>
            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDeleteExperiment(null)}>Cancel</Button>
              <Button type="button" className="bg-red-600 hover:bg-red-700 focus:ring-red-600" onClick={confirmDelete}>Delete experiment</Button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
