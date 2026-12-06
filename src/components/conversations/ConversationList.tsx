"use client";

import React from "react";
import Badge, { BadgeVariant } from "@/components/ui/Badge";
import { ConversationThread, ChannelType, ConversationStatus } from "@/types/conversation";

export type ConversationListProps = {
  conversations: ConversationThread[];
  selectedId?: string;
  onSelectConversation: (id: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedChannel: string;
  onChannelChange: (ch: string) => void;
};

const channelFilterOptions = [
  { id: "all", label: "All" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "web", label: "Web Chat" },
  { id: "email", label: "Email" },
];

const channelConfigMap: Record<ChannelType, { label: string; badgeClass: string; icon: string }> = {
  whatsapp: {
    label: "WhatsApp",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
    icon: "📱",
  },
  web: {
    label: "Web Chat",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200/60",
    icon: "💬",
  },
  email: {
    label: "Email",
    badgeClass: "bg-violet-50 text-violet-700 border-violet-200/60",
    icon: "✉️",
  },
};

const statusBadgeMap: Record<ConversationStatus, { variant: BadgeVariant; label: string }> = {
  resolved: { variant: "success", label: "Resolved" },
  active: { variant: "neutral", label: "Active" },
  pending: { variant: "warning", label: "Pending" },
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function ConversationList({
  conversations,
  selectedId,
  onSelectConversation,
  searchQuery,
  onSearchChange,
  selectedChannel,
  onChannelChange,
}: ConversationListProps) {
  // Filter logic
  const filteredConversations = conversations.filter((item) => {
    const matchesChannel =
      selectedChannel === "all" || item.channel === selectedChannel;

    const query = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !query ||
      item.customer.name.toLowerCase().includes(query) ||
      (item.customer.company &&
        item.customer.company.toLowerCase().includes(query)) ||
      item.lastMessage.toLowerCase().includes(query);

    return matchesChannel && matchesQuery;
  });

  return (
    <aside className="w-full md:w-80 lg:w-96 flex flex-col bg-white border-r border-gray-200 shrink-0 h-full">
      {/* Search Header */}
      <div className="p-4 border-b border-gray-100 space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold tracking-tight text-gray-900">
            Inbox
          </h1>
          <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
            {conversations.length} total
          </span>
        </div>

        {/* Search input */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
              />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-lg border border-gray-200 pl-9 pr-3 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
          />
        </div>

        {/* Channel Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {channelFilterOptions.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChannelChange(tab.id)}
              className={`rounded-full px-2.5 py-1 font-medium transition-colors whitespace-nowrap ${
                selectedChannel === tab.id
                  ? "bg-green-700 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
        {filteredConversations.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-gray-600">
              No conversations found
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Try adjusting your search query or channel filter.
            </p>
          </div>
        ) : (
          filteredConversations.map((item) => {
            const isSelected = item.id === selectedId;
            const channelInfo = channelConfigMap[item.channel];
            const statusInfo = statusBadgeMap[item.status];

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectConversation(item.id)}
                className={`w-full text-left p-4 transition-colors flex items-start gap-3 border-l-4 ${
                  isSelected
                    ? "bg-green-50/60 border-green-600"
                    : "border-transparent hover:bg-gray-50/80"
                }`}
              >
                {/* Initials Avatar */}
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700 font-semibold text-xs"
                  aria-hidden="true"
                >
                  {getInitials(item.customer.name)}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-sm font-semibold text-gray-900 truncate">
                      {item.customer.name}
                    </span>
                    <time className="text-[11px] text-gray-400 shrink-0 whitespace-nowrap">
                      {item.lastMessageTimestamp}
                    </time>
                  </div>

                  {item.customer.company && (
                    <p className="text-xs text-gray-500 truncate">
                      {item.customer.company}
                    </p>
                  )}

                  <p className="mt-1 text-xs text-gray-600 line-clamp-2">
                    {item.lastMessage}
                  </p>

                  {/* Metadata Tags */}
                  <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium border ${channelInfo.badgeClass}`}
                    >
                      <span>{channelInfo.icon}</span>
                      <span>{channelInfo.label}</span>
                    </span>

                    <Badge variant={statusInfo.variant}>
                      {statusInfo.label}
                    </Badge>

                    {item.isAiHandled && (
                      <span className="inline-flex items-center rounded-md bg-purple-50 px-1.5 py-0.5 text-[10px] font-medium text-purple-700 border border-purple-200/60">
                        ⚡ AI Handled
                      </span>
                    )}

                    {item.unreadCount > 0 && (
                      <span className="ml-auto inline-flex items-center justify-center h-4.5 min-w-4.5 px-1 rounded-full bg-green-700 text-white text-[10px] font-bold">
                        {item.unreadCount}
                      </span>
                    )}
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
