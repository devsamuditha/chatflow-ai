"use client";

import { FormEvent, useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import ChannelIcon from "@/components/channels/ChannelIcon";
import { ChannelDefinition } from "@/types/channel";

export default function ChannelConfigurationDialog({
  open,
  definition,
  initialConfiguration,
  onClose,
  onSave,
}: {
  open: boolean;
  definition: ChannelDefinition | null;
  initialConfiguration: Record<string, string>;
  onClose: () => void;
  onSave: (configuration: Record<string, string>) => void;
}) {
  const [configuration, setConfiguration] = useState<Record<string, string>>(initialConfiguration);
  const [visibleFields, setVisibleFields] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open, onClose]);

  if (!open || !definition) return null;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    definition.fields.forEach((field) => {
      if (field.required && !configuration[field.key]?.trim()) {
        nextErrors[field.key] = `${field.label} is required.`;
      }
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      onSave(configuration);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="channel-config-title">
      <button type="button" className="absolute inset-0 bg-gray-950/40 backdrop-blur-[2px]" onClick={onClose} aria-label="Close configuration dialog" />
      <form onSubmit={submit} className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-xl">
        <div className="flex items-center gap-3 border-b border-gray-100 px-6 py-5">
          <ChannelIcon type={definition.type} />
          <div className="min-w-0 flex-1">
            <h2 id="channel-config-title" className="text-lg font-semibold text-gray-900">Configure {definition.name}</h2>
            <p className="mt-0.5 text-xs text-gray-500">Frontend demo only. Do not enter real credentials.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-600" aria-label="Close">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          {definition.fields.map((field) => (
            <Input
              key={field.key}
              name={field.key}
              label={field.label}
              type={field.type === "password" && visibleFields[field.key] ? "text" : field.type || "text"}
              placeholder={field.placeholder}
              value={configuration[field.key] || ""}
              error={errors[field.key]}
              onChange={(event) => setConfiguration((previous) => ({ ...previous, [field.key]: event.target.value }))}
              rightElement={
                field.type === "password" ? (
                  <button
                    type="button"
                    onClick={() => setVisibleFields((previous) => ({ ...previous, [field.key]: !previous[field.key] }))}
                    className="rounded px-1 text-xs font-medium text-gray-500 hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-600"
                    aria-label={visibleFields[field.key] ? `Hide ${field.label}` : `Show ${field.label}`}
                  >
                    {visibleFields[field.key] ? "Hide" : "Show"}
                  </button>
                ) : undefined
              }
            />
          ))}
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            This demonstration does not connect to a real account or store live tokens.
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-100 px-6 py-4">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save & Connect</Button>
        </div>
      </form>
    </div>
  );
}
