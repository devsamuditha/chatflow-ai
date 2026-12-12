"use client";

import { useEffect } from "react";
import Button from "@/components/ui/Button";
import ChannelIcon from "@/components/channels/ChannelIcon";
import { ChannelDefinition, ChannelType } from "@/types/channel";

export default function AddChannelDialog({
  open,
  channels,
  addedTypes,
  onClose,
  onAdd,
}: {
  open: boolean;
  channels: ChannelDefinition[];
  addedTypes: ChannelType[];
  onClose: () => void;
  onAdd: (channelType: ChannelType) => void;
}) {
  useEffect(() => {
    if (!open) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="add-channel-title">
      <button type="button" className="absolute inset-0 bg-gray-950/40 backdrop-blur-[2px]" onClick={onClose} aria-label="Close add channel dialog" />
      <div className="relative max-h-[85vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h2 id="add-channel-title" className="text-lg font-semibold text-gray-900">Add a channel</h2>
            <p className="mt-1 text-sm text-gray-500">Choose a channel for this organization.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-600" aria-label="Close">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="grid max-h-[60vh] grid-cols-1 gap-3 overflow-y-auto p-6 sm:grid-cols-2">
          {channels.map((channel) => {
            const isAdded = addedTypes.includes(channel.type);
            return (
              <article key={channel.type} className="flex items-start gap-3 rounded-xl border border-gray-200 p-4">
                <ChannelIcon type={channel.type} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-gray-400">{channel.category}</p>
                      <h3 className="mt-0.5 text-sm font-semibold text-gray-900">{channel.name}</h3>
                    </div>
                    {isAdded && <span className="rounded-full bg-green-50 px-2 py-1 text-[10px] font-semibold text-green-700">Added</span>}
                  </div>
                  <p className="mt-1 text-xs leading-5 text-gray-500">{channel.description}</p>
                  <Button
                    type="button"
                    size="sm"
                    variant={isAdded ? "outline" : "primary"}
                    disabled={isAdded}
                    onClick={() => onAdd(channel.type)}
                    className="mt-3"
                  >
                    {isAdded ? "Already added" : "Add channel"}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
