"use client";

import React, { useState, useRef, useEffect } from "react";
import Badge, { BadgeVariant } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import {
  ConversationThread,
  ConversationStatus,
  ChannelType,
} from "@/types/conversation";

export type ChatWindowProps = {
  conversation: ConversationThread | null;
  onSendMessage: (text: string) => void;
  onToggleStatus: (newStatus: ConversationStatus) => void;
  onBackToList?: () => void;
};

const statusBadgeMap: Record<ConversationStatus, { variant: BadgeVariant; label: string }> = {
  resolved: { variant: "success", label: "Resolved" },
  active: { variant: "neutral", label: "Active" },
  pending: { variant: "warning", label: "Pending" },
};

const channelConfigMap: Record<ChannelType, { label: string; icon: string }> = {
  whatsapp: { label: "WhatsApp", icon: "📱" },
  web: { label: "Web Chat", icon: "💬" },
  email: { label: "Email", icon: "✉️" },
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

export default function ChatWindow({
  conversation,
  onSendMessage,
  onToggleStatus,
  onBackToList,
}: ChatWindowProps) {
  const [replyText, setReplyText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of messages feed when new message arrives
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation?.messages]);

  if (!conversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-gray-50/50 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700 text-2xl">
          💬
        </div>
        <h2 className="mt-4 text-base font-semibold text-gray-800">
          No Conversation Selected
        </h2>
        <p className="mt-1 text-xs text-gray-500 max-w-xs">
          Select a customer conversation from the inbox on the left to review
          message history and send replies.
        </p>
      </div>
    );
  }

  const channelInfo = channelConfigMap[conversation.channel];
  const statusInfo = statusBadgeMap[conversation.status];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    onSendMessage(replyText.trim());
    setReplyText("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  return (
    <section className="flex-1 flex flex-col bg-white h-full min-w-0">
      {/* Chat Header */}
      <header className="px-4 py-3 sm:px-6 sm:py-3.5 border-b border-gray-200 flex items-center justify-between gap-3 bg-white shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {/* Mobile Back Button */}
          {onBackToList && (
            <button
              type="button"
              onClick={onBackToList}
              aria-label="Back to conversations list"
              className="md:hidden p-1.5 -ml-1 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
                />
              </svg>
            </button>
          )}

          {/* Customer Avatar */}
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700 font-semibold text-xs shadow-xs"
            aria-hidden="true"
          >
            {getInitials(conversation.customer.name)}
          </div>

          {/* Customer Details */}
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-bold text-gray-900 truncate">
                {conversation.customer.name}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600">
                <span>{channelInfo.icon}</span>
                <span>{channelInfo.label}</span>
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500 truncate">
              {conversation.customer.company && (
                <span>{conversation.customer.company}</span>
              )}
              {conversation.customer.email && (
                <>
                  <span>•</span>
                  <span className="truncate">{conversation.customer.email}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Header Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <Badge variant={statusInfo.variant}>
            {statusInfo.label}
          </Badge>

          {conversation.status === "active" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onToggleStatus("resolved")}
              className="text-xs"
            >
              Resolve
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onToggleStatus("active")}
              className="text-xs"
            >
              Reopen
            </Button>
          )}
        </div>
      </header>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-gray-50/40">
        {conversation.messages.map((msg) => {
          const isAgent = msg.sender === "agent";
          const isAi = msg.sender === "ai";

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${
                isAgent ? "items-end" : "items-start"
              }`}
            >
              {/* Sender Name & Tag */}
              <div className="flex items-center gap-1.5 text-[11px] text-gray-500 mb-1 px-1">
                <span className="font-medium text-gray-700">
                  {msg.senderName || (isAgent ? "Support Agent" : "Customer")}
                </span>
                {isAi && (
                  <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-1 rounded">
                    AI Bot
                  </span>
                )}
                <span>•</span>
                <span>{msg.timestamp}</span>
              </div>

              {/* Message Bubble */}
              <div
                className={`max-w-[85%] sm:max-w-[70%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed shadow-xs whitespace-pre-line ${
                  isAgent
                    ? "bg-green-700 text-white rounded-tr-xs"
                    : isAi
                    ? "bg-purple-50 text-purple-950 border border-purple-200/80 rounded-tl-xs"
                    : "bg-white text-gray-800 border border-gray-200 rounded-tl-xs"
                }`}
              >
                {msg.text}
              </div>

              {/* Delivery Status Indicator */}
              {isAgent && msg.status && (
                <span className="text-[10px] text-gray-400 mt-0.5 px-1 capitalize">
                  {msg.status}
                </span>
              )}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Composer */}
      <footer className="p-3 sm:p-4 border-t border-gray-200 bg-white shrink-0">
        <form onSubmit={handleSend} className="space-y-2">
          <div className="relative">
            <textarea
              rows={2}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Reply to ${conversation.customer.name} via ${channelInfo.label}... (Press Enter to send)`}
              className="w-full resize-none rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 transition-colors"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
              <span>Sending via {channelInfo.label} API</span>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!replyText.trim()}
              className="gap-1.5"
            >
              <span>Send reply</span>
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
                />
              </svg>
            </Button>
          </div>
        </form>
      </footer>
    </section>
  );
}
