"use client";

import ChannelIcon from "@/components/channels/ChannelIcon";
import { ConversationThread } from "@/types/conversation";
import { ChannelType } from "@/types/channel";

export type ConversationCategory =
  | "all"
  | "unassigned"
  | "assigned"
  | "ai"
  | "waiting"
  | "resolved"
  | "archived";

export type ConversationListProps = {
  conversations: ConversationThread[];
  selectedId?: string;
  onSelectConversation: (id: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedChannel: string;
  onChannelChange: (channel: string) => void;
  selectedStatus: string;
  onStatusChange: (status: string) => void;
  selectedAgent: string;
  onAgentChange: (agent: string) => void;
  category: ConversationCategory;
  onCategoryChange: (category: ConversationCategory) => void;
};

const channelLabels: Record<ChannelType, string> = {
  whatsapp: "WhatsApp",
  website: "Website",
  email: "Email",
  messenger: "Messenger",
  instagram: "Instagram",
  telegram: "Telegram",
  sms: "SMS",
  viber: "Viber",
  slack: "Slack",
  discord: "Discord",
};

function getInitials(name: string) {
  return name.split(" ").map((part) => part[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
}

export default function ConversationList({
  conversations,
  selectedId,
  onSelectConversation,
  searchQuery,
  onSearchChange,
  selectedChannel,
  onChannelChange,
  selectedStatus,
  onStatusChange,
  selectedAgent,
  onAgentChange,
  category,
  onCategoryChange,
}: ConversationListProps) {
  const filtered = conversations.filter((conversation) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      conversation.customer.name.toLowerCase().includes(query) ||
      conversation.customer.email?.toLowerCase().includes(query) ||
      conversation.customer.company?.toLowerCase().includes(query) ||
      conversation.lastMessage.toLowerCase().includes(query);
    const matchesChannel = selectedChannel === "all" || conversation.channel === selectedChannel;
    const matchesStatus = selectedStatus === "all" || conversation.status === selectedStatus;
    const matchesAgent =
      selectedAgent === "all" ||
      (selectedAgent === "unassigned" && !conversation.assignedAgent) ||
      conversation.assignedAgent?.id === selectedAgent;
    const matchesCategory =
      category === "all" ||
      (category === "unassigned" && !conversation.assignedAgent) ||
      (category === "assigned" && Boolean(conversation.assignedAgent)) ||
      (category === "ai" && conversation.mode === "ai") ||
      (category === "waiting" && conversation.mode === "waiting") ||
      (category === "resolved" && conversation.status === "resolved") ||
      (category === "archived" && conversation.status === "archived");

    return matchesSearch && matchesChannel && matchesStatus && matchesAgent && matchesCategory;
  });

  const channels = Array.from(new Set(conversations.map((conversation) => conversation.channel)));
  const agents = Array.from(
    new Map(
      conversations
        .filter((conversation) => conversation.assignedAgent)
        .map((conversation) => [conversation.assignedAgent!.id, conversation.assignedAgent!])
    ).values()
  );

  return (
    <aside className="flex h-full w-full flex-col border-r border-gray-200 bg-white md:w-[340px] lg:w-[360px]">
      <div className="border-b border-gray-100 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900">Conversations</h2>
          <span className="rounded-full bg-gray-100 px-2 py-1 text-[11px] font-semibold text-gray-500">{filtered.length}</span>
        </div>
        <div className="relative mt-3">
          <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search customer or message"
            className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-xs text-gray-900 placeholder:text-gray-400 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20"
          />
        </div>
        <select
          value={category}
          onChange={(event) => onCategoryChange(event.target.value as ConversationCategory)}
          className="mt-3 w-full rounded-lg border border-gray-200 px-2 py-1.5 text-[11px] text-gray-600 focus:border-green-600 focus:outline-none lg:hidden"
          aria-label="Filter by inbox category"
        >
          <option value="all">All Conversations</option>
          <option value="unassigned">Unassigned</option>
          <option value="assigned">Assigned to Me</option>
          <option value="ai">AI Handled</option>
          <option value="waiting">Waiting for Human</option>
          <option value="resolved">Resolved</option>
          <option value="archived">Archived</option>
        </select>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <select value={selectedChannel} onChange={(event) => onChannelChange(event.target.value)} className="min-w-0 rounded-lg border border-gray-200 px-2 py-1.5 text-[11px] text-gray-600 focus:border-green-600 focus:outline-none" aria-label="Filter by channel">
            <option value="all">Channel: All</option>
            {channels.map((channel) => <option key={channel} value={channel}>{channelLabels[channel]}</option>)}
          </select>
          <select value={selectedStatus} onChange={(event) => onStatusChange(event.target.value)} className="min-w-0 rounded-lg border border-gray-200 px-2 py-1.5 text-[11px] text-gray-600 focus:border-green-600 focus:outline-none" aria-label="Filter by status">
            <option value="all">Status: All</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="resolved">Resolved</option>
            <option value="archived">Archived</option>
          </select>
          <select value={selectedAgent} onChange={(event) => onAgentChange(event.target.value)} className="min-w-0 rounded-lg border border-gray-200 px-2 py-1.5 text-[11px] text-gray-600 focus:border-green-600 focus:outline-none" aria-label="Filter by agent">
            <option value="all">Agent: All</option>
            <option value="unassigned">Unassigned</option>
            {agents.map((agent) => <option key={agent.id} value={agent.id}>{agent.name}</option>)}
          </select>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-gray-700">No conversations found</p>
            <p className="mt-1 text-xs text-gray-400">Try clearing a search or filter.</p>
          </div>
        ) : (
          filtered.map((conversation) => {
            const isSelected = conversation.id === selectedId;
            return (
              <button
                key={conversation.id}
                type="button"
                onClick={() => onSelectConversation(conversation.id)}
                className={`relative flex w-full gap-3 border-b border-gray-100 px-4 py-3.5 text-left transition-colors ${
                  isSelected ? "bg-green-50" : "hover:bg-gray-50"
                } ${isSelected ? "before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:bg-green-700" : ""}`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-semibold text-green-700">{getInitials(conversation.customer.name)}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-gray-900">{conversation.customer.name}</p>
                    {conversation.priority === "urgent" && <span className="h-2 w-2 rounded-full bg-red-500" aria-label="Urgent priority" />}
                    {conversation.priority === "high" && <span className="h-2 w-2 rounded-full bg-amber-500" aria-label="High priority" />}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-gray-500">{conversation.lastMessage}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <ChannelIcon type={conversation.channel} size="sm" />
                    <span className="text-[10px] font-medium text-gray-500">{channelLabels[conversation.channel]}</span>
                    <span className="ml-auto text-[10px] text-gray-400">{conversation.lastMessageTimestamp}</span>
                    {conversation.unreadCount > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-green-700 px-1 text-[10px] font-bold text-white">{conversation.unreadCount}</span>}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
