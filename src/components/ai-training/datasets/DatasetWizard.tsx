"use client";

import { FormEvent, useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import {
  DatasetValidationResult,
  TrainingDataset,
  TrainingDatasetCategory,
  TrainingDatasetStatus,
  TrainingExample,
} from "@/types/ai-datasets";

const categories: TrainingDatasetCategory[] = [
  "Customer Support",
  "Sales Conversations",
  "FAQ Responses",
  "Business-Specific Responses",
  "Custom Dataset",
];

export default function DatasetWizard({
  open,
  initialDataset,
  onClose,
  onSave,
}: {
  open: boolean;
  initialDataset?: TrainingDataset;
  onClose: () => void;
  onSave: (
    data: {
      name: string;
      description: string;
      category: TrainingDatasetCategory;
      purpose: string;
      status: TrainingDatasetStatus;
      examples: TrainingExample[];
      validation: DatasetValidationResult;
    },
  ) => void;
}) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState(initialDataset?.name || "");
  const [description, setDescription] = useState(initialDataset?.description || "");
  const [category, setCategory] = useState<TrainingDatasetCategory>(
    initialDataset?.category || "Customer Support"
  );
  const [purpose, setPurpose] = useState(initialDataset?.purpose || "");
  const [examples, setExamples] = useState<TrainingExample[]>(
    initialDataset?.examples || []
  );
  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState("");
  const [systemInstruction, setSystemInstruction] = useState("");
  const [exampleCategory, setExampleCategory] = useState("General");
  const [tags, setTags] = useState("");
  const [editingExampleId, setEditingExampleId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const validation = useMemo(() => {
    const missingResponses = examples.filter(
      (example) => !example.idealResponse.trim()
    ).length;
    const duplicateExamples = examples.filter((example, index, all) =>
      all.some(
        (other, otherIndex) =>
          otherIndex !== index &&
          other.question.trim().toLowerCase() ===
            example.question.trim().toLowerCase()
      )
    ).length;
    const invalidExamples = examples.filter(
      (example) =>
        !example.question.trim() ||
        !example.idealResponse.trim() ||
        example.idealResponse.trim().length < 12
    ).length;
    const estimatedTokens = examples.reduce(
      (total, example) =>
        total +
        Math.ceil(
          `${example.question} ${example.idealResponse} ${example.systemInstruction || ""}`
            .split(/\s+/)
            .length * 1.35
        ),
      0
    );
    const warnings: string[] = [];
    if (missingResponses) warnings.push(`${missingResponses} example(s) are missing responses.`);
    if (duplicateExamples) warnings.push(`${duplicateExamples} duplicate question(s) detected.`);
    if (invalidExamples) warnings.push(`${invalidExamples} example(s) need a complete answer.`);
    if (!examples.length) warnings.push("Add at least one training example.");
    return {
      missingResponses,
      duplicateExamples,
      invalidExamples,
      estimatedTokens,
      warnings,
    } satisfies DatasetValidationResult;
  }, [examples]);

  if (!open) return null;

  const resetExampleForm = () => {
    setQuestion("");
    setResponse("");
    setSystemInstruction("");
    setExampleCategory("General");
    setTags("");
    setEditingExampleId(null);
  };

  const addOrUpdateExample = (event: FormEvent) => {
    event.preventDefault();
    if (!question.trim() || !response.trim()) {
      setError("Customer question and ideal assistant response are required.");
      return;
    }
    setError("");
    const example: TrainingExample = {
      id: editingExampleId || `example-${Date.now()}`,
      question: question.trim(),
      idealResponse: response.trim(),
      systemInstruction: systemInstruction.trim() || undefined,
      category: exampleCategory.trim() || "General",
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    };
    setExamples((previous) =>
      editingExampleId
        ? previous.map((item) => (item.id === editingExampleId ? example : item))
        : [example, ...previous]
    );
    resetExampleForm();
  };

  const editExample = (example: TrainingExample) => {
    setEditingExampleId(example.id);
    setQuestion(example.question);
    setResponse(example.idealResponse);
    setSystemInstruction(example.systemInstruction || "");
    setExampleCategory(example.category);
    setTags(example.tags.join(", "));
  };

  const submitWizard = (status: TrainingDatasetStatus) => {
    if (!name.trim() || !description.trim() || !purpose.trim()) {
      setStep(1);
      setError("Name, description, and intended purpose are required.");
      return;
    }
    onSave({
      name: name.trim(),
      description: description.trim(),
      category,
      purpose: purpose.trim(),
      status,
      examples,
      validation,
    });
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="dataset-wizard-title">
      <button type="button" className="absolute inset-0 bg-gray-950/40" onClick={onClose} aria-label="Close dataset wizard" />
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-green-700">Simulated dataset wizard</p>
            <h2 id="dataset-wizard-title" className="mt-1 text-lg font-semibold text-gray-900">
              {initialDataset ? "Edit training dataset" : "Create training dataset"}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100" aria-label="Close">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="grid grid-cols-4 border-b border-gray-100 px-6">
          {["Information", "Examples", "Review", "Save"].map((label, index) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(index + 1)}
              className={`border-b-2 py-3 text-[10px] font-semibold sm:text-xs ${
                step === index + 1 ? "border-green-700 text-green-700" : "border-transparent text-gray-400"
              }`}
            >
              {index + 1}. {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 1 && (
            <div className="mx-auto max-w-2xl space-y-4">
              <Input label="Dataset name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Customer support replies" />
              <label className="block text-sm font-medium text-gray-700">
                Description
                <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} className="mt-1.5 w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-green-600 focus:outline-none" />
              </label>
              <label className="block text-sm font-medium text-gray-700">
                Dataset category
                <select value={category} onChange={(event) => setCategory(event.target.value as TrainingDatasetCategory)} className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm">
                  {categories.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
              <label className="block text-sm font-medium text-gray-700">
                Intended purpose
                <textarea value={purpose} onChange={(event) => setPurpose(event.target.value)} rows={3} className="mt-1.5 w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-green-600 focus:outline-none" />
              </label>
              {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[280px_1fr]">
              <form onSubmit={addOrUpdateExample} className="space-y-3 rounded-xl border border-gray-200 p-4">
                <h3 className="text-sm font-semibold text-gray-900">{editingExampleId ? "Edit example" : "Add example"}</h3>
                <label className="block text-xs font-medium text-gray-700">Customer question
                  <textarea value={question} onChange={(event) => setQuestion(event.target.value)} rows={3} className="mt-1.5 w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-xs focus:border-green-600 focus:outline-none" />
                </label>
                <label className="block text-xs font-medium text-gray-700">Ideal assistant response
                  <textarea value={response} onChange={(event) => setResponse(event.target.value)} rows={4} className="mt-1.5 w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-xs focus:border-green-600 focus:outline-none" />
                </label>
                <label className="block text-xs font-medium text-gray-700">System instruction
                  <textarea value={systemInstruction} onChange={(event) => setSystemInstruction(event.target.value)} rows={2} className="mt-1.5 w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-xs focus:border-green-600 focus:outline-none" />
                </label>
                <Input label="Category" value={exampleCategory} onChange={(event) => setExampleCategory(event.target.value)} />
                <Input label="Tags" value={tags} onChange={(event) => setTags(event.target.value)} placeholder="refund, policy" />
                {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
                <div className="flex gap-2">
                  <Button type="submit" size="sm" className="flex-1">{editingExampleId ? "Save" : "Add"}</Button>
                  {editingExampleId && <Button type="button" variant="outline" size="sm" onClick={resetExampleForm}>Cancel</Button>}
                </div>
              </form>

              <div className="min-w-0">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900">Training examples</h3>
                  <span className="text-xs text-gray-400">{examples.length} total</span>
                </div>
                {examples.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-gray-300 py-12 text-center text-xs text-gray-500">No examples yet.</div>
                ) : (
                  <div className="space-y-2">
                    {examples.map((example) => (
                      <div key={example.id} className="rounded-xl border border-gray-200 p-3">
                        <p className="text-xs font-semibold text-gray-900">{example.question}</p>
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-gray-500">{example.idealResponse}</p>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {example.tags.map((tag) => <span key={tag} className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-600">{tag}</span>)}
                        </div>
                        <div className="mt-2 flex gap-1">
                          <button type="button" onClick={() => editExample(example)} className="rounded px-2 py-1 text-[10px] font-semibold text-green-700 hover:bg-green-50">Edit</button>
                          <button type="button" onClick={() => setExamples((previous) => [...previous, { ...example, id: `example-${Date.now()}`, question: `${example.question} (copy)` }])} className="rounded px-2 py-1 text-[10px] font-semibold text-gray-600 hover:bg-gray-100">Duplicate</button>
                          <button type="button" onClick={() => setExamples((previous) => previous.filter((item) => item.id !== example.id))} className="rounded px-2 py-1 text-[10px] font-semibold text-red-600 hover:bg-red-50">Delete</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="mx-auto max-w-2xl space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  ["Examples", examples.length],
                  ["Missing responses", validation.missingResponses],
                  ["Duplicates", validation.duplicateExamples],
                  ["Est. tokens", validation.estimatedTokens],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-gray-200 p-3">
                    <p className="text-[10px] text-gray-500">{label}</p>
                    <p className="mt-1 text-lg font-bold text-gray-900">{value}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-gray-200 p-4">
                <h3 className="text-sm font-semibold text-gray-900">Simulated validation result</h3>
                {validation.warnings.length ? (
                  <ul className="mt-3 space-y-2">
                    {validation.warnings.map((warning) => (
                      <li key={warning} className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">{warning}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-800">No validation issues detected in the mock data.</p>
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="mx-auto max-w-xl text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12l4 4L19 6" /></svg>
              </div>
              <h3 className="mt-4 text-base font-semibold text-gray-900">Save dataset</h3>
              <p className="mt-1 text-sm text-gray-500">Save this dataset as a draft or mark it Ready after mock validation.</p>
              <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
                <Button type="button" variant="outline" onClick={() => submitWizard("Draft")}>Save as Draft</Button>
                <Button type="button" onClick={() => submitWizard("Ready")} disabled={validation.invalidExamples > 0 || validation.duplicateExamples > 0 || validation.missingResponses > 0 || examples.length === 0}>Mark as Ready</Button>
              </div>
              {(validation.invalidExamples > 0 || validation.duplicateExamples > 0 || validation.missingResponses > 0 || examples.length === 0) && (
                <p className="mt-3 text-xs text-amber-700">Resolve the review warnings before marking this dataset Ready.</p>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-between gap-2 border-t border-gray-100 px-6 py-4">
          <Button type="button" variant="outline" onClick={() => setStep((current) => Math.max(1, current - 1))} disabled={step === 1}>Back</Button>
          {step < 4 ? <Button type="button" onClick={() => setStep((current) => Math.min(4, current + 1))}>Continue</Button> : <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>}
        </div>
      </div>
    </div>
  );
}
