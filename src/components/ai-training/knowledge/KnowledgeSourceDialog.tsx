"use client";

import { FormEvent, useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import {
  KnowledgeSource,
  KnowledgeSourceStatus,
  KnowledgeSourceType,
} from "@/types/ai-knowledge";

type Tab = "document" | "website" | "article" | "faq";

export default function KnowledgeSourceDialog({
  open,
  initialSource,
  onClose,
  onSave,
}: {
  open: boolean;
  initialSource?: KnowledgeSource;
  onClose: () => void;
  onSave: (data: {
    name: string;
    type: KnowledgeSourceType;
    sizeOrUrl: string;
    status: KnowledgeSourceStatus;
  }) => void;
}) {
  const [tab, setTab] = useState<Tab>("document");
  const [name, setName] = useState(initialSource?.name || "");
  const [websiteUrl, setWebsiteUrl] = useState(
    initialSource?.type === "Website URL" || initialSource?.type === "Website Sitemap"
      ? initialSource.location
      : ""
  );
  const [articleContent, setArticleContent] = useState("");
  const [faqQuestion, setFaqQuestion] = useState("");
  const [faqAnswer, setFaqAnswer] = useState("");
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: string } | null>(null);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!open) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open, onClose]);

  if (!open) return null;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (initialSource) {
      if (!name.trim()) {
        setError("Source name is required.");
        return;
      }
      setProgress(100);
      window.setTimeout(() => {
        onSave({
          name: name.trim(),
          type: initialSource.type,
          sizeOrUrl: initialSource.sizeOrUrl,
          status: initialSource.status,
        });
        setProgress(0);
      }, 350);
      return;
    }

    let resolvedName = name.trim();
    let resolvedType: KnowledgeSourceType = "Manual Article";
    let resolvedLocation = "";

    if (tab === "document") {
      resolvedType = "PDF";
      resolvedLocation = selectedFile?.size || "Document pending";
      if (!selectedFile && !initialSource) {
        setError("Select or drop a document to continue.");
        return;
      }
      resolvedName = resolvedName || selectedFile?.name || "Uploaded document";
    } else if (tab === "website") {
      resolvedType = "Website URL";
      resolvedLocation = websiteUrl.trim();
      if (!resolvedName || !resolvedLocation) {
        setError("Website name and URL are required.");
        return;
      }
    } else if (tab === "article") {
      resolvedType = "Manual Article";
      if (!resolvedName || !articleContent.trim()) {
        setError("Article title and content are required.");
        return;
      }
      resolvedLocation = "5 sections";
    } else {
      resolvedType = "FAQ";
      if (!resolvedName || !faqQuestion.trim() || !faqAnswer.trim()) {
        setError("FAQ name, question, and answer are required.");
        return;
      }
      resolvedLocation = "1 entry";
    }

    setProgress(10);
    window.setTimeout(() => setProgress(55), 250);
    window.setTimeout(() => setProgress(100), 500);
    window.setTimeout(() => {
      onSave({
        name: resolvedName,
        type: resolvedType,
        sizeOrUrl: resolvedLocation,
        status: "Queued",
      });
      setProgress(0);
    }, 650);
  };

  const setDroppedFile = (file: File) => {
    setSelectedFile({
      name: file.name,
      size: `${Math.max(file.size / 1024 / 1024, 0.01).toFixed(2)} MB`,
    });
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="knowledge-source-dialog-title">
      <button type="button" className="absolute inset-0 bg-gray-950/40 backdrop-blur-[2px]" onClick={onClose} aria-label="Close knowledge source dialog" />
      <form onSubmit={submit} className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h2 id="knowledge-source-dialog-title" className="text-lg font-semibold text-gray-900">
              {initialSource ? "Edit knowledge source" : "Add knowledge source"}
            </h2>
            <p className="mt-1 text-xs text-gray-500">All uploads and processing are simulated demonstrations.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-600" aria-label="Close">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {!initialSource && (
          <div className="flex gap-1 overflow-x-auto border-b border-gray-100 px-6 pt-3">
            {([
              ["document", "Upload documents"],
              ["website", "Add website"],
              ["article", "Manual article"],
              ["faq", "Import FAQ"],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`shrink-0 border-b-2 px-3 py-3 text-xs font-semibold ${
                  tab === id ? "border-green-700 text-green-700" : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        <div className="space-y-4 px-6 py-5">
          {initialSource && (
            <Input label="Source name" value={name} onChange={(event) => setName(event.target.value)} />
          )}

          {tab === "document" && !initialSource && (
            <div
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                const file = event.dataTransfer.files[0];
                if (file) setDroppedFile(file);
              }}
              className="rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-5 py-8 text-center"
            >
              {selectedFile ? (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 text-left">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{selectedFile.name}</p>
                    <p className="mt-0.5 text-xs text-gray-500">{selectedFile.size}</p>
                  </div>
                  <button type="button" onClick={() => setSelectedFile(null)} className="text-xs font-semibold text-red-600">Remove</button>
                </div>
              ) : (
                <>
                  <p className="text-sm font-medium text-gray-700">Drag and drop PDF, DOCX, TXT or CSV</p>
                  <p className="mt-1 text-xs text-gray-400">Demo files are not uploaded or stored</p>
                  <label className="mt-4 inline-flex cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-50">
                    Choose file
                    <input
                      type="file"
                      accept=".pdf,.docx,.txt,.csv"
                      className="hidden"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) setDroppedFile(file);
                      }}
                    />
                  </label>
                </>
              )}
            </div>
          )}

          {tab === "website" && !initialSource && (
            <>
              <Input label="Website name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Customer Help Center" />
              <Input label="Website URL" type="url" value={websiteUrl} onChange={(event) => setWebsiteUrl(event.target.value)} placeholder="https://example.com" />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="text-sm font-medium text-gray-700">Crawl depth
                  <select className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm" defaultValue="2">
                    <option value="1">1 level</option>
                    <option value="2">2 levels</option>
                    <option value="3">3 levels</option>
                  </select>
                </label>
                <label className="text-sm font-medium text-gray-700">Source kind
                  <select className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm" defaultValue="URL">
                    <option value="URL">Website URL</option>
                    <option value="sitemap">Website Sitemap</option>
                  </select>
                </label>
              </div>
            </>
          )}

          {tab === "article" && !initialSource && (
            <>
              <Input label="Article title" value={name} onChange={(event) => setName(event.target.value)} />
              <label className="block text-sm font-medium text-gray-700">
                Article content
                <textarea value={articleContent} onChange={(event) => setArticleContent(event.target.value)} rows={7} className="mt-1.5 w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-green-600 focus:outline-none" placeholder="Write the business information customers should know..." />
              </label>
            </>
          )}

          {tab === "faq" && !initialSource && (
            <>
              <Input label="FAQ collection name" value={name} onChange={(event) => setName(event.target.value)} />
              <Input label="Question" value={faqQuestion} onChange={(event) => setFaqQuestion(event.target.value)} />
              <label className="block text-sm font-medium text-gray-700">
                Answer
                <textarea value={faqAnswer} onChange={(event) => setFaqAnswer(event.target.value)} rows={5} className="mt-1.5 w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-green-600 focus:outline-none" />
              </label>
            </>
          )}

          {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}

          {progress > 0 && (
            <div>
              <div className="mb-1 flex justify-between text-xs text-gray-500"><span>Simulating upload</span><span>{progress}%</span></div>
              <div className="h-2 rounded-full bg-gray-100"><div className="h-full rounded-full bg-green-600 transition-[width]" style={{ width: `${progress}%` }} /></div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-100 px-6 py-4">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={progress > 0}>{initialSource ? "Save changes" : "Add & process"}</Button>
        </div>
      </form>
    </div>
  );
}
