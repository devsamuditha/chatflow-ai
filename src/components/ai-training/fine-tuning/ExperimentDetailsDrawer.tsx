"use client";

import { FineTuningExperiment } from "@/types/ai-finetuning";

export default function ExperimentDetailsDrawer({
  experiment,
  onClose,
}: {
  experiment: FineTuningExperiment | null;
  onClose: () => void;
}) {
  if (!experiment) return null;

  const comparison = [
    ["Response relevance", experiment.metrics.responseRelevance, 78],
    ["Instruction following", experiment.metrics.instructionFollowing, 76],
    ["Tone consistency", experiment.metrics.toneConsistency, 81],
    ["Accuracy", experiment.metrics.accuracy, 77],
  ] as const;

  return (
    <div className="fixed inset-0 z-[65]" role="dialog" aria-modal="true" aria-labelledby="experiment-details-title">
      <button type="button" className="absolute inset-0 bg-gray-950/30" onClick={onClose} aria-label="Close experiment details" />
      <aside className="absolute inset-y-0 right-0 w-full max-w-3xl overflow-y-auto border-l border-gray-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-green-700">{experiment.status} experiment</p>
            <h2 id="experiment-details-title" className="mt-1 text-lg font-semibold text-gray-900">{experiment.name}</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100" aria-label="Close">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="space-y-5 px-5 py-5">
          <div>
            <p className="text-sm leading-6 text-gray-600">{experiment.description}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-gray-50 p-3"><dt className="text-[10px] text-gray-500">Progress</dt><dd className="mt-1 text-lg font-bold text-gray-900">{experiment.progress}%</dd></div>
              <div className="rounded-xl bg-gray-50 p-3"><dt className="text-[10px] text-gray-500">Dataset</dt><dd className="mt-1 truncate text-xs font-semibold text-gray-900">{experiment.datasetName}</dd></div>
              <div className="rounded-xl bg-gray-50 p-3"><dt className="text-[10px] text-gray-500">Base model</dt><dd className="mt-1 truncate text-xs font-semibold text-gray-900">{experiment.baseModelName}</dd></div>
              <div className="rounded-xl bg-gray-50 p-3"><dt className="text-[10px] text-gray-500">Model version</dt><dd className="mt-1 truncate text-xs font-semibold text-green-700">{experiment.finalModelVersion || "Pending"}</dd></div>
            </dl>
          </div>

          <section className="rounded-xl border border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-900">Simulated training progress</h3>
            <div className="mt-3 h-2 rounded-full bg-gray-100"><div className={`h-full rounded-full ${experiment.status === "Failed" ? "bg-red-500" : "bg-green-600"}`} style={{ width: `${experiment.progress}%` }} /></div>
            <p className="mt-2 text-xs text-gray-500">{experiment.status === "Completed" ? "Demo training completed." : `${experiment.progress}% simulated progress`}</p>
          </section>

          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-gray-200 p-4">
              <h3 className="text-sm font-semibold text-gray-900">Training configuration</h3>
              <dl className="mt-3 space-y-2 text-xs">
                {[
                  ["Learning rate", experiment.configuration.learningRate],
                  ["Epochs", experiment.configuration.epochs],
                  ["Batch size", experiment.configuration.batchSize],
                  ["Validation split", experiment.configuration.validationSplit],
                  ["Objective", experiment.configuration.objective],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3"><dt className="text-gray-400">{label}</dt><dd className="text-right font-medium text-gray-800">{value}</dd></div>
                ))}
              </dl>
            </div>
            <div className="rounded-xl border border-gray-200 p-4">
              <h3 className="text-sm font-semibold text-gray-900">Validation metrics</h3>
              <dl className="mt-3 space-y-2 text-xs">
                {[
                  ["Training loss", experiment.metrics.trainingLoss],
                  ["Validation loss", experiment.metrics.validationLoss],
                  ["Evaluation score", `${experiment.metrics.evaluationScore}%`],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3"><dt className="text-gray-400">{label}</dt><dd className="font-medium text-gray-800">{value}</dd></div>
                ))}
              </dl>
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900">Base vs fine-tuned demo</h3>
              <span className="text-[10px] font-semibold text-amber-700">SIMULATED</span>
            </div>
            <div className="mt-4 space-y-4">
              {comparison.map(([label, tuned, base]) => (
                <div key={label}>
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="text-gray-600">{label}</span>
                    <span className="text-gray-400">Base {base}% → <strong className="text-green-700">Tuned {tuned}%</strong></span>
                  </div>
                  <div className="relative h-2.5 overflow-hidden rounded-full bg-gray-100">
                    <div className="absolute inset-y-0 left-0 rounded-full bg-gray-300" style={{ width: `${base}%` }} />
                    <div className="absolute inset-y-0 left-0 rounded-full bg-green-600" style={{ width: `${tuned}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[10px] leading-5 text-gray-500">These comparison values are illustrative frontend demo data, not measured results from a real fine-tuned provider model.</p>
          </section>

          <section className="rounded-xl border border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-900">Simulated training logs</h3>
            <div className="mt-3 space-y-2">
              {experiment.logs.map((log, index) => (
                <div key={`${log.timestamp}-${index}`} className="grid grid-cols-[64px_1fr] gap-2 rounded-lg bg-gray-50 px-3 py-2 font-mono text-[10px]">
                  <span className="text-gray-400">{log.timestamp}</span>
                  <span className={log.level === "success" ? "text-green-700" : log.level === "warning" ? "text-amber-700" : "text-gray-700"}>{log.message}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
