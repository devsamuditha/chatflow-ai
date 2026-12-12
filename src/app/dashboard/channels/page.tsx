"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import Button from "@/components/ui/Button";
import ChannelCard from "@/components/channels/ChannelCard";
import AddChannelDialog from "@/components/channels/AddChannelDialog";
import ChannelConfigurationDialog from "@/components/channels/ChannelConfigurationDialog";
import { useOrganization } from "@/context/OrganizationContext";
import { channelDefinitions, channelDefinitionMap } from "@/data/mockChannels";
import { ChannelType } from "@/types/channel";

type ConfirmationAction = {
  title: string;
  description: string;
  confirmLabel: string;
  channelType: ChannelType;
  action: "disconnect" | "remove";
};

export default function ChannelsPage() {
  const {
    activeOrganization,
    organizationChannels,
    addOrganizationChannel,
    removeOrganizationChannel,
    updateOrganizationChannel,
  } = useOrganization();

  const [addOpen, setAddOpen] = useState(false);
  const [configType, setConfigType] = useState<ChannelType | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "connected" | "action_required" | "disconnected">("all");
  const [search, setSearch] = useState("");
  const [confirmation, setConfirmation] = useState<ConfirmationAction | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!confirmation) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setConfirmation(null);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [confirmation]);

  const filteredChannels = useMemo(() => {
    return organizationChannels.filter((channel) => {
      const definition = channelDefinitionMap[channel.channelType];
      const matchesSearch =
        !search.trim() ||
        definition.name.toLowerCase().includes(search.toLowerCase().trim()) ||
        definition.category.toLowerCase().includes(search.toLowerCase().trim());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "connected" && channel.status === "connected") ||
        (statusFilter === "action_required" &&
          (channel.status === "configuration_required" || channel.status === "error")) ||
        (statusFilter === "disconnected" &&
          (channel.status === "disconnected" || channel.status === "not_connected"));

      return matchesSearch && matchesStatus;
    });
  }, [organizationChannels, search, statusFilter]);

  const connectedCount = organizationChannels.filter((channel) => channel.status === "connected").length;
  const configurationCount = organizationChannels.filter(
    (channel) => channel.status === "configuration_required" || channel.status === "error"
  ).length;

  const handleConnect = (channelType: ChannelType) => {
    updateOrganizationChannel(channelType, { status: "connecting" });
    window.setTimeout(() => {
      updateOrganizationChannel(channelType, { status: "connected" });
      setFeedback(`${channelDefinitionMap[channelType].name} connected in demo mode.`);
    }, 650);
  };

  const handleAdd = (channelType: ChannelType) => {
    if (addOrganizationChannel(channelType)) {
      setFeedback(`${channelDefinitionMap[channelType].name} added to ${activeOrganization?.name}.`);
      setAddOpen(false);
    }
  };

  const handleDisconnect = (channelType: ChannelType) => {
    setConfirmation({
      title: "Disconnect channel?",
      description: `This disconnects ${channelDefinitionMap[channelType].name} only for ${activeOrganization?.name}. Historical conversations remain available.`,
      confirmLabel: "Disconnect",
      channelType,
      action: "disconnect",
    });
  };

  const handleRemove = (channelType: ChannelType) => {
    setConfirmation({
      title: "Remove channel?",
      description: `Remove ${channelDefinitionMap[channelType].name} from this organization. Historical conversations will not be deleted.`,
      confirmLabel: "Remove",
      channelType,
      action: "remove",
    });
  };

  const confirmAction = () => {
    if (!confirmation) return;
    if (confirmation.action === "disconnect") {
      updateOrganizationChannel(confirmation.channelType, { status: "disconnected" });
      setFeedback(`${channelDefinitionMap[confirmation.channelType].name} disconnected.`);
    } else {
      removeOrganizationChannel(confirmation.channelType);
      setFeedback(`${channelDefinitionMap[confirmation.channelType].name} removed from this organization.`);
    }
    setConfirmation(null);
  };

  const configChannel = configType
    ? organizationChannels.find((channel) => channel.channelType === configType)
    : undefined;

  return (
    <DashboardShell>
      <div className="space-y-6">
        {feedback && (
          <div role="status" className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback(null)} className="rounded p-1 text-green-700 hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-green-600" aria-label="Dismiss notification">Dismiss</button>
          </div>
        )}

        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-green-700">{activeOrganization?.name}</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900">Channels</h1>
            <p className="mt-1 text-sm text-gray-500">Manage the communication channels available to this organization.</p>
          </div>
          <Button type="button" onClick={() => setAddOpen(true)}>
            <span className="mr-1.5 text-lg leading-none" aria-hidden="true">+</span>
            Add channel
          </Button>
        </section>

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
            <p className="text-xs font-medium text-gray-500">Active channels</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">{organizationChannels.length}</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
            <p className="text-xs font-medium text-gray-500">Connected</p>
            <p className="mt-1 text-2xl font-bold text-green-700">{connectedCount}</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
            <p className="text-xs font-medium text-gray-500">Needs setup</p>
            <p className="mt-1 text-2xl font-bold text-amber-700">{configurationCount}</p>
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative sm:w-72">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search channels..."
              className="w-full rounded-lg border border-gray-300 py-2 pl-3 pr-3 text-sm focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {([
              ["all", "All"],
              ["connected", "Connected"],
              ["action_required", "Needs setup"],
              ["disconnected", "Disconnected"],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setStatusFilter(value)}
                className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  statusFilter === value ? "bg-green-700 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {filteredChannels.length > 0 ? (
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredChannels.map((channel) => (
              <ChannelCard
                key={channel.channelType}
                definition={channelDefinitionMap[channel.channelType]}
                channel={channel}
                onConfigure={() => setConfigType(channel.channelType)}
                onConnect={() => handleConnect(channel.channelType)}
                onDisconnect={() => handleDisconnect(channel.channelType)}
                onRemove={() => handleRemove(channel.channelType)}
              />
            ))}
          </section>
        ) : (
          <section className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
            <h2 className="text-base font-semibold text-gray-900">No channels match</h2>
            <p className="mt-1 text-sm text-gray-500">Try another filter or add a channel to this organization.</p>
            <Button type="button" variant="outline" className="mt-4" onClick={() => setAddOpen(true)}>Add channel</Button>
          </section>
        )}
      </div>

      <AddChannelDialog
        open={addOpen}
        channels={channelDefinitions}
        addedTypes={organizationChannels.map((channel) => channel.channelType)}
        onClose={() => setAddOpen(false)}
        onAdd={handleAdd}
      />

      <ChannelConfigurationDialog
        key={configType || "closed"}
        open={configType !== null}
        definition={configType ? channelDefinitionMap[configType] : null}
        initialConfiguration={configChannel?.configuration || {}}
        onClose={() => setConfigType(null)}
        onSave={(configuration) => {
          if (!configType) return;
          updateOrganizationChannel(configType, {
            status: "connected",
            configuration,
          });
          setFeedback(`${channelDefinitionMap[configType].name} configuration saved. Demo connection is active.`);
          setConfigType(null);
        }}
      />

      {confirmation && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="confirmation-title">
          <button type="button" className="absolute inset-0 bg-gray-950/40 backdrop-blur-[2px]" onClick={() => setConfirmation(null)} aria-label="Close confirmation" />
          <div className="relative w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-xl">
            <h2 id="confirmation-title" className="text-lg font-semibold text-gray-900">{confirmation.title}</h2>
            <p className="mt-2 text-sm leading-6 text-gray-600">{confirmation.description}</p>
            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setConfirmation(null)}>Cancel</Button>
              <Button type="button" className="bg-red-600 hover:bg-red-700 focus:ring-red-600" onClick={confirmAction}>{confirmation.confirmLabel}</Button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
