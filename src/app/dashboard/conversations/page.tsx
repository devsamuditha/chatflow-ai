"use client";

import React, { useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import ConversationList from "@/components/conversations/ConversationList";
import ChatWindow from "@/components/conversations/ChatWindow";
import { mockConversations } from "@/data/mockConversations";
import {
  ConversationThread,
  ConversationStatus,
  Message,
} from "@/types/conversation";

export default function ConversationsPage() {
  const [conversations, setConversations] =
    useState<ConversationThread[]>(mockConversations);
  const [selectedId, setSelectedId] = useState<string>(
    mockConversations[0]?.id || ""
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChannel, setSelectedChannel] = useState("all");
  const [isMobileViewingChat, setIsMobileViewingChat] = useState(false);

  const selectedConversation =
    conversations.find((c) => c.id === selectedId) || null;

  const handleSelectConversation = (id: string) => {
    setSelectedId(id);
    setIsMobileViewingChat(true);

    // Mark as read in local state
    setConversations((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, unreadCount: 0 } : item
      )
    );
  };

  const handleSendMessage = (text: string) => {
    if (!selectedId) return;

    const newMessage: Message = {
      id: `msg-custom-${Date.now()}`,
      sender: "agent",
      senderName: "Samu (You)",
      text,
      timestamp: "Just now",
      status: "delivered",
    };

    setConversations((prev) =>
      prev.map((thread) => {
        if (thread.id === selectedId) {
          return {
            ...thread,
            lastMessage: text,
            lastMessageTimestamp: "Just now",
            status: "active",
            messages: [...thread.messages, newMessage],
          };
        }
        return thread;
      })
    );
  };

  const handleToggleStatus = (newStatus: ConversationStatus) => {
    if (!selectedId) return;

    setConversations((prev) =>
      prev.map((thread) =>
        thread.id === selectedId ? { ...thread, status: newStatus } : thread
      )
    );
  };

  return (
    <DashboardShell>
      <div className="rounded-2xl border border-gray-200 bg-white shadow-xs overflow-hidden flex h-[calc(100vh-8.5rem)] min-h-[500px]">
        {/* Left Pane: Conversation List */}
        <div
          className={`h-full w-full md:w-auto ${
            isMobileViewingChat ? "hidden md:block" : "block"
          }`}
        >
          <ConversationList
            conversations={conversations}
            selectedId={selectedId}
            onSelectConversation={handleSelectConversation}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedChannel={selectedChannel}
            onChannelChange={setSelectedChannel}
          />
        </div>

        {/* Right Pane: Chat Window */}
        <div
          className={`flex-1 h-full min-w-0 ${
            isMobileViewingChat ? "flex" : "hidden md:flex"
          }`}
        >
          <ChatWindow
            conversation={selectedConversation}
            onSendMessage={handleSendMessage}
            onToggleStatus={handleToggleStatus}
            onBackToList={() => setIsMobileViewingChat(false)}
          />
        </div>
      </div>
    </DashboardShell>
  );
}
