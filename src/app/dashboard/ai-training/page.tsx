"use client";

import Link from "next/link";
import DashboardShell from "@/components/dashboard/DashboardShell";
import OverviewStats from "@/components/ai-training/OverviewStats";
import RAGPipeline from "@/components/ai-training/RAGPipeline";
import { useOrganization } from "@/context/OrganizationContext";
import {
  emptyAITrainingOverview,
  mockAITrainingOverviews,
} from "@/data/mockAITraining";

const activityStyles = {
  knowledge: "bg-green-100 text-green-700",
  dataset: "bg-blue-100 text-blue-700",
  experiment: "bg-violet-100 text-violet-700",
  evaluation: "bg-amber-100 text-amber-700",
};

export default function AITrainingOverviewPage() {
  const { activeOrganization } = useOrganization();
  const overview =
    (activeOrganization &&
      mockAITrainingOverviews[activeOrganization.id]) ||
    emptyAITrainingOverview;

  const healthItems = [
    ["Knowledge readiness", overview.health.knowledgeReadiness],
    ["Retrieval performance", overview.health.retrievalPerformance],
    ["Response relevance", overview.health.responseRelevance],
    ["Evaluation score", overview.health.evaluationScore],
  ] as const;

  return (
    <DashboardShell>
      <div className="space-y-6">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-green-700">
              {activeOrganization?.name || "No organization"}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900">
              AI Training Overview
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Simulated RAG and fine-tuning readiness for this organization.
            </p>
          </div>
          <span className="w-fit rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
            Demo data
          </span>
        </section>

        <OverviewStats
          totalKnowledgeSources={overview.totalKnowledgeSources}
          indexedKnowledgeSources={overview.indexedKnowledgeSources}
          totalKnowledgeChunks={overview.totalKnowledgeChunks}
          trainingDatasets={overview.trainingDatasets}
          fineTuningExperiments={overview.fineTuningExperiments}
          activeAIModel={overview.activeAIModel}
        />

        <RAGPipeline stages={overview.ragPipeline} />

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-5">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 xl:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  Fine-Tuning Overview
                </h2>
                <p className="mt-1 text-xs text-gray-500">Simulated experiment summary</p>
              </div>
              <span className="text-[10px] font-semibold text-gray-400">DEMO</span>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-gray-50 p-3">
                <dt className="text-[10px] text-gray-500">Total datasets</dt>
                <dd className="mt-1 text-xl font-bold text-gray-900">{overview.fineTuning.totalDatasets}</dd>
              </div>
              <div className="rounded-xl bg-gray-50 p-3">
                <dt className="text-[10px] text-gray-500">Ready datasets</dt>
                <dd className="mt-1 text-xl font-bold text-green-700">{overview.fineTuning.readyDatasets}</dd>
              </div>
              <div className="rounded-xl bg-gray-50 p-3">
                <dt className="text-[10px] text-gray-500">Completed</dt>
                <dd className="mt-1 text-xl font-bold text-gray-900">{overview.fineTuning.completedExperiments}</dd>
              </div>
              <div className="rounded-xl bg-gray-50 p-3">
                <dt className="text-[10px] text-gray-500">Running</dt>
                <dd className="mt-1 text-xl font-bold text-amber-700">{overview.fineTuning.runningExperiments}</dd>
              </div>
            </dl>
            <div className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-xs">
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Latest experiment</span>
                <span className="text-right font-medium text-gray-800">{overview.fineTuning.latestExperiment}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Model version</span>
                <span className="text-right font-medium text-gray-800">{overview.fineTuning.currentModelVersion}</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 xl:col-span-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-gray-900">AI Health</h2>
                <p className="mt-1 text-xs text-gray-500">Illustrative demo metrics</p>
              </div>
              <span className="text-xs text-gray-400">{overview.health.lastEvaluationDate}</span>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {healthItems.map(([label, value]) => (
                <div key={label}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-gray-600">{label}</span>
                    <span className="font-semibold text-gray-900">{value}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-green-600"
                      style={{ width: `${value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-5">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 xl:col-span-3">
            <div>
              <h2 className="text-base font-semibold text-gray-900">Recent AI Training Activity</h2>
              <p className="mt-1 text-xs text-gray-500">Mock organization events</p>
            </div>
            {overview.recentActivities.length > 0 ? (
              <div className="mt-4 divide-y divide-gray-100">
                {overview.recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3 py-3">
                    <span className={`mt-0.5 h-8 w-8 shrink-0 rounded-lg ${activityStyles[activity.type]} flex items-center justify-center`}>
                      <span className="h-2 w-2 rounded-full bg-current" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-gray-900">{activity.title}</p>
                      <p className="mt-1 text-xs leading-5 text-gray-500">{activity.description}</p>
                    </div>
                    <time className="shrink-0 text-[10px] text-gray-400">{activity.timestamp}</time>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center">
                <p className="text-sm font-medium text-gray-700">No AI training activity</p>
                <p className="mt-1 text-xs text-gray-500">This new organization has not created any demo training data.</p>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 xl:col-span-2">
            <h2 className="text-base font-semibold text-gray-900">Quick Actions</h2>
            <p className="mt-1 text-xs text-gray-500">Continue with the AI Training Center</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
              <Link href="/dashboard/ai-training/knowledge" className="rounded-xl border border-gray-200 px-3 py-3 text-xs font-semibold text-gray-700 transition-colors hover:border-green-200 hover:bg-green-50 hover:text-green-700">
                Add Knowledge
              </Link>
              <Link href="/dashboard/ai-training/datasets" className="rounded-xl border border-gray-200 px-3 py-3 text-xs font-semibold text-gray-700 transition-colors hover:border-green-200 hover:bg-green-50 hover:text-green-700">
                Create Dataset
              </Link>
              <Link href="/dashboard/ai-training/playground" className="rounded-xl border border-gray-200 px-3 py-3 text-xs font-semibold text-gray-700 transition-colors hover:border-green-200 hover:bg-green-50 hover:text-green-700">
                Test AI Assistant
              </Link>
              <Link href="/dashboard/ai-training/evaluations" className="rounded-xl border border-gray-200 px-3 py-3 text-xs font-semibold text-gray-700 transition-colors hover:border-green-200 hover:bg-green-50 hover:text-green-700">
                Run Evaluation
              </Link>
            </div>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
