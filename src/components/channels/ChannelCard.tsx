"use client";

import Badge, { BadgeVariant } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ChannelIcon from "@/components/channels/ChannelIcon";
import { ChannelDefinition, OrganizationChannel, ChannelStatus } from "@/types/channel";

const statusStyles: Record<ChannelStatus, { variant: BadgeVariant; label: string }> = {
  available: { variant: "neutral", label: "Available" },
  not_connected: { variant: "neutral", label: "Not connected" },
  connecting: { variant: "warning", label: "Connecting" },
  connected: { variant: "success", label: "Connected" },
  configuration_required: { variant: "warning", label: "Configuration required" },
  disconnected: { variant: "neutral", label: "Disconnected" },
  error: { variant: "warning", label: "Error" },
};

export default function ChannelCard({
  definition,
  channel,
  onConfigure,
  onConnect,
  onDisconnect,
  onRemove,
}: {
  definition: ChannelDefinition;
  channel: OrganizationChannel;
  onConfigure: () => void;
  onConnect: () => void;
  onDisconnect: () => void;
  onRemove: () => void;
}) {
  const status = statusStyles[channel.status];
  const isConnected = channel.status === "connected";
  const needsConfiguration = channel.status === "configuration_required";

  return (
    <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <ChannelIcon type={definition.type} size="lg" />
        <Badge variant={status.variant} dot>{status.label}</Badge>
      </div>
      <div className="mt-4">
        <p className="text-xs font-medium text-gray-400">{definition.category}</p>
        <h2 className="mt-1 text-base font-semibold text-gray-900">{definition.name}</h2>
        <p className="mt-1.5 min-h-10 text-sm leading-5 text-gray-500">{definition.description}</p>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
        {needsConfiguration ? (
          <Button type="button" size="sm" onClick={onConfigure}>Configure</Button>
        ) : isConnected ? (
          <>
            <Button type="button" variant="outline" size="sm" onClick={onConfigure}>Configure</Button>
            <Button type="button" variant="ghost" size="sm" onClick={onDisconnect}>Disconnect</Button>
          </>
        ) : (
          <Button type="button" size="sm" onClick={onConnect} isLoading={channel.status === "connecting"}>
            {channel.status === "disconnected" ? "Reconnect" : "Connect"}
          </Button>
        )}
        <button
          type="button"
          onClick={onRemove}
          className="ml-auto rounded-md px-2 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          Remove
        </button>
      </div>
    </article>
  );
}
