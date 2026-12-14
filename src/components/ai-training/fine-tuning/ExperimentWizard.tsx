"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { TrainingDataset } from "@/types/ai-datasets";
import {
  FineTuningConfiguration,
  FineTuningExperimentStatus,
  MockBaseModel,
  TrainingObjective,
} from "@/types/ai-finetuning";

export default function ExperimentWizard({
  open,
  readyDatasets,
  models,
  initialExperiment,
  onClose,
  onSave,
}: {
  open: boolean;
  readyDatasets: TrainingDataset[];
  models: MockBaseModel[];
  initialExperiment?: {
    id: string;
    name: string;
    description: string;
    purpose: string;
  };
  onClose: () => void;
  onSave: (data: {
    name: string;
    description: string;
    purpose: string;
    datasetId: string;
    datasetName: string;
    baseModelId: string;
    baseModelName: string;
    status: FineTuningExperimentStatus;
    configuration: FineTuningConfiguration;
  }) => void;
}) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState(initialExperiment?.name || "");
  const [description, setDescription] = useState(initialExperiment?.description || "");
  const [purpose, setPurpose] = useState(initialExperiment?.purpose || "");
  const [datasetId, setDatasetId] = useState("");
  const [baseModelId, setBaseModelId] = useState(models[0]?.id || "");
  const [learningRate, setLearningRate] = useState("0.0002");
  const [epochs, setEpochs] = useState("3");
  const [batchSize, setBatchSize] = useState("8");
  const [validationSplit, setValidationSplit] = useState("0.15");
  const [objective, setObjective] = useState<TrainingObjective>("Instruction Following");
  const [error, setError] = useState("");

  if (!open) return null;

  const selectedDataset = readyDatasets.find((dataset) => dataset.id === datasetId);
  const selectedModel = models.find((model) => model.id === baseModelId);

  const validateStep = () => {
    if (step === 1 && (!name.trim() || !description.trim() || !purpose.trim())) {
      setError("Experiment name, description, and purpose are required.");
      return false;
    }
    if (step === 2 && !selectedDataset) {
      setError("Select a Ready dataset.");
      return false;
    }
    if (step === 3 && !selectedModel) {
      setError("Select a base model.");
      return false;
    }
    setError("");
    return true;
  };

  const continueStep = () => {
    if (validateStep()) setStep((current) => Math.min(5, current + 1));
  };

  const submit = (status: FineTuningExperimentStatus) => {
    if (!selectedDataset || !selectedModel) {
      setStep(selectedDataset ? 3 : 2);
      setError("A Ready dataset and base model are required.");
      return;
    }
    onSave({
      name: name.trim(),
      description: description.trim(),
      purpose: purpose.trim(),
      datasetId: selectedDataset.id,
      datasetName: selectedDataset.name,
      baseModelId: selectedModel.id,
      baseModelName: selectedModel.name,
      status,
      configuration: {
        learningRate: Number(learningRate),
        epochs: Number(epochs),
        batchSize: Number(batchSize),
        validationSplit: Number(validationSplit),
        objective,
      },
    });
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="experiment-wizard-title">
      <button type="button" className="absolute inset-0 bg-gray-950/40" onClick={onClose} aria-label="Close experiment wizard" />
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-green-700">Simulated fine-tuning wizard</p>
            <h2 id="experiment-wizard-title" className="mt-1 text-lg font-semibold text-gray-900">{initialExperiment ? "Edit experiment draft" : "Create fine-tuning experiment"}</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100" aria-label="Close">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="grid grid-cols-5 border-b border-gray-100 px-6">
          {["Details", "Dataset", "Model", "Configuration", "Review"].map((label, index) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(index + 1)}
              className={`border-b-2 py-3 text-[9px] font-semibold sm:text-xs ${step === index + 1 ? "border-green-700 text-green-700" : "border-transparent text-gray-400"}`}
            >
              {index + 1}. {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 1 && (
            <div className="mx-auto max-w-2xl space-y-4">
              <Input label="Experiment name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Customer response tone v1" />
              <label className="block text-sm font-medium text-gray-700">Description
                <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} className="mt-1.5 w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-green-600 focus:outline-none" />
              </label>
              <label className="block text-sm font-medium text-gray-700">Training purpose
                <textarea value={purpose} onChange={(event) => setPurpose(event.target.value)} rows={3} className="mt-1.5 w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-green-600 focus:outline-none" />
              </label>
            </div>
          )}

          {step === 2 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Select a Ready dataset</h3>
              <p className="mt-1 text-xs text-gray-500">Only organization datasets that passed mock validation can be used.</p>
              {readyDatasets.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-gray-300 py-10 text-center text-xs text-gray-500">No Ready datasets are available for this organization.</div>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {readyDatasets.map((dataset) => (
                    <button key={dataset.id} type="button" onClick={() => setDatasetId(dataset.id)} className={`rounded-xl border p-4 text-left transition-colors ${datasetId === dataset.id ? "border-green-600 bg-green-50" : "border-gray-200 hover:bg-gray-50"}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{dataset.name}</p>
                          <p className="mt-1 text-xs text-gray-500">{dataset.category}</p>
                        </div>
                        {datasetId === dataset.id && <span className="rounded-full bg-green-700 px-2 py-0.5 text-[10px] font-bold text-white">Selected</span>}
                      </div>
                      <div className="mt-3 flex items-center justify-between text-[10px] text-gray-500">
                        <span>{dataset.examples.length} examples</span>
                        <span>{dataset.validation?.estimatedTokens.toLocaleString() || 0} est. tokens</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
              {models.map((model) => (
                <button key={model.id} type="button" onClick={() => setBaseModelId(model.id)} className={`rounded-xl border p-4 text-left ${baseModelId === model.id ? "border-green-600 bg-green-50" : "border-gray-200 hover:bg-gray-50"}`}>
                  <p className="text-[10px] font-semibold text-green-700">{model.provider}</p>
                  <h3 className="mt-1 text-sm font-semibold text-gray-900">{model.name}</h3>
                  <p className="mt-1 text-xs text-gray-500">{model.modelType}</p>
                  <p className="mt-3 text-xs leading-5 text-gray-600">{model.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1">{model.capabilities.map((capability) => <span key={capability} className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-600">{capability}</span>)}</div>
                  <p className="mt-3 text-[10px] text-gray-400">{model.context}</p>
                </button>
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="mx-auto grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                ["Learning rate", "learningRate", "0.0002", "Controls how quickly the simulated model updates."],
                ["Epochs", "epochs", "3", "Number of complete passes through the training examples."],
                ["Batch size", "batchSize", "8", "Number of examples processed in each simulated batch."],
                ["Validation split", "validationSplit", "0.15", "Share of examples reserved for demo validation."],
              ].map(([label, field, placeholder, help]) => (
                <div key={field}>
                  {field === "learningRate" ? (
                    <Input label={label} type="number" value={learningRate} onChange={(event) => setLearningRate(event.target.value)} placeholder={placeholder} helperText={help} />
                  ) : field === "epochs" ? (
                    <Input label={label} type="number" value={epochs} onChange={(event) => setEpochs(event.target.value)} placeholder={placeholder} helperText={help} />
                  ) : field === "batchSize" ? (
                    <Input label={label} type="number" value={batchSize} onChange={(event) => setBatchSize(event.target.value)} placeholder={placeholder} helperText={help} />
                  ) : (
                    <Input label={label} type="number" value={validationSplit} onChange={(event) => setValidationSplit(event.target.value)} placeholder={placeholder} helperText={help} />
                  )}
                </div>
              ))}
              <label className="block text-sm font-medium text-gray-700 sm:col-span-2">Training objective
                <select value={objective} onChange={(event) => setObjective(event.target.value as TrainingObjective)} className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm">
                  {(["Instruction Following", "Response Tone", "Domain Knowledge", "Response Consistency"] as TrainingObjective[]).map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
                <p className="mt-1.5 text-xs font-normal text-gray-500">Defines the behavior the simulated experiment should optimize for.</p>
              </label>
            </div>
          )}

          {step === 5 && (
            <div className="mx-auto max-w-2xl">
              <div className="rounded-xl border border-gray-200 p-5">
                <dl className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                  {[
                    ["Experiment", name],
                    ["Dataset", selectedDataset?.name || "Not selected"],
                    ["Base model", selectedModel?.name || "Not selected"],
                    ["Objective", objective],
                    ["Learning rate", learningRate],
                    ["Epochs", epochs],
                    ["Batch size", batchSize],
                    ["Validation split", validationSplit],
                  ].map(([label, value]) => (
                    <div key={label}><dt className="text-gray-400">{label}</dt><dd className="mt-1 font-semibold text-gray-900">{value}</dd></div>
                  ))}
                </dl>
                <p className="mt-5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">Starting this experiment will only simulate progress and generate demo metrics. No real model will be trained.</p>
              </div>
            </div>
          )}

          {error && <p role="alert" className="mt-4 text-xs text-red-600">{error}</p>}
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4">
          <Button type="button" variant="outline" onClick={() => setStep((current) => Math.max(1, current - 1))} disabled={step === 1}>Back</Button>
          {step < 5 ? (
            <Button type="button" onClick={continueStep}>Continue</Button>
          ) : (
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => submit("Draft")}>Save draft</Button>
              <Button type="button" onClick={() => submit("Queued")}>Start experiment</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
