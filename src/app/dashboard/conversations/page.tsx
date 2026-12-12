"use client";

import { useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import ConversationList, { ConversationCategory } from "@/components/conversations/ConversationList";
import ChatWindow from "@/components/conversations/ChatWindow";
import { useOrganization } from "@/context/OrganizationContext";
import { mockConversations } from "@/data/mockConversations";
import { ConversationStatus, ConversationThread, Message } from "@/types/conversation";

const navigationItems: { id: ConversationCategory; label: string }[] = [
  { id: "all", label: "All Conversations" },
  { id: "unassigned", label: "Unassigned" },
  { id: "assigned", label: "Assigned to Me" },
  { id: "ai", label: "AI Handled" },
  { id: "waiting", label: "Waiting for Human" },
  { id: "resolved", label: "Resolved" },
  { id: "archived", label: "Archived" },
];

export default function ConversationsPage() {
  const { activeOrganization } = useOrganization();
  const organizationConversations = mockConversations.filter(
    (conversation) => conversation.organizationId === activeOrganization?.id
  );

  const [conversations, setConversations] = useState<ConversationThread[]>(
    mockConversations
  );
  const [selectedId, setSelectedId] = useState<string>(
    organizationConversations[0]?.id || ""
  );
  const [category, setCategory] = useState<ConversationCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChannel, setSelectedChannel] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedAgent, setSelectedAgent] = useState("all");
  const [isMobileViewingChat, setIsMobileViewingChat] = useState(false);

  const visibleConversations = conversations.filter(
    (conversation) => conversation.organizationId === activeOrganization?.id
  );
  const selectedConversation =
    visibleConversations.find((conversation) => conversation.id === selectedId) ||
    visibleConversations[0] ||
    null;

  const handleSelectConversation = (id: string) => {
    setSelectedId(id);
    setIsMobileViewingChat(true);
    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.id === id ? { ...conversation, unreadCount: 0 } : conversation
      )
    );
  };

  const handleSendMessage = (text: string) => {
    if (!selectedConversation) return;
    const message: Message = {
      id: `msg-custom-${Date.now()}`,
      sender: "agent",
      senderName: "Samu (You)",
      text,
      timestamp: "Just now",
      status: "delivered",
    };
    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.id === selectedConversation.id
          ? {
              ...conversation,
              lastMessage: text,
              lastMessageTimestamp: "Just now",
              messages: [...conversation.messages, message],
            }
          : conversation
      )
    );
  };

  const handleToggleStatus = (status: ConversationStatus) => {
    if (!selectedConversation) return;
    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.id === selectedConversation.id
          ? {
              ...conversation,
              status,
              mode:
                status === "resolved"
                  ? "resolved"
                  : status === "pending"
                  ? "waiting"
                  : conversation.mode === "resolved"
                  ? "human"
                  : conversation.mode,
            }
          : conversation
      )
    );
  };

  const handleTakeOver = () => {
    if (!selectedConversation) return;
    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.id === selectedConversation.id
          ? {
              ...conversation,
              mode: "human",
              status: "active",
              assignedAgent: {
                id: "agent-1",
                name: "Samu Kasari",
                initials: "SK",
                avatarColor: "bg-green-700",
              },
            }
          : conversation
      )
    );
  };

  const handleReturnToAI = () => {
    if (!selectedConversation) return;
    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.id === selectedConversation.id
          ? { ...conversation, mode: "ai", status: "active" }
          : conversation
      )
    );
  };

  const handleAssignAgent = (agentId: string, name: string, initials: string) => {
    if (!selectedConversation) return;
    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.id === selectedConversation.id
          ? {
              ...conversation,
              assignedAgent: {
                id: agentId,
                name,
                initials,
                avatarColor: agentId === "agent-1" ? "bg-green-700" : agentId === "agent-2" ? "bg-blue-700" : "bg-violet-700",
              },
            }
          : conversation
      )
    );
  };

  const handlePriorityChange = (priority: ConversationThread["priority"]) => {
    if (!selectedConversation) return;
    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.id === selectedConversation.id ? { ...conversation, priority } : conversation
      )
    );
  };

  const handleTagsChange = (tags: string[]) => {
    if (!selectedConversation) return;
    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.id === selectedConversation.id ? { ...conversation, tags } : conversation
      )
    );
  };

  return (
    <DashboardShell>
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
        <div className="flex h-[calc(100vh-8.5rem)] min-h-[560px]">
          <aside className={`hidden w-[190px] shrink-0 border-r border-gray-200 bg-gray-50/60 p-3 lg:block ${
            isMobileViewingChat ? "md:hidden lg:block" : ""
          }`}>
            <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400">Inbox</p>
            <nav aria-label="Conversation categories" className="space-y-1">
              {navigationItems.map((item) => {
                const count =
                  item.id === "all"
                    ? visibleConversations.length
                    : item.id === "unassigned"
                    ? visibleConversations.filter((conversation) => !conversation.assignedAgent).length
                    : item.id === "assigned"
                    ? visibleConversations.filter((conversation) => conversation.assignedAgent?.id === "agent-1").length
                    : item.id === "ai"
                    ? visibleConversations.filter((conversation) => conversation.mode === "ai").length
                    : item.id === "waiting"
                    ? visibleConversations.filter((conversation) => conversation.mode === "waiting").length
                    : item.id === "resolved"
                    ? visibleConversations.filter((conversation) => conversation.status === "resolved").length
                    : visibleConversations.filter((conversation) => conversation.status === "archived").length;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCategory(item.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                      category === item.id ? "bg-white text-green-700 shadow-xs" : "text-gray-600 hover:bg-white/80 hover:text-gray-900"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${category === item.id ? "bg-green-100 text-green-700" : "bg-gray-200/70 text-gray-500"}`}>{count}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          <div className={`h-full w-full md:w-auto ${isMobileViewingChat ? "hidden md:block" : "block"}`}>
            <ConversationList
              conversations={visibleConversations}
              selectedId={selectedConversation?.id}
              onSelectConversation={handleSelectConversation}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedChannel={selectedChannel}
              onChannelChange={setSelectedChannel}
              selectedStatus={selectedStatus}
              onStatusChange={setSelectedStatus}
              selectedAgent={selectedAgent}
              onAgentChange={setSelectedAgent}
              category={category}
              onCategoryChange={setCategory}
            />
          </div>

          <div className={`min-w-0 flex-1 ${isMobileViewingChat ? "flex" : "hidden md:flex"}`}>
            <ChatWindow
              key={selectedConversation?.id || "empty"}
              conversation={selectedConversation}
              onSendMessage={handleSendMessage}
              onToggleStatus={handleToggleStatus}
              onTakeOver={handleTakeOver}
              onReturnToAI={handleReturnToAI}
              onAssignAgent={handleAssignAgent}
              onPriorityChange={handlePriorityChange}
              onTagsChange={handleTagsChange}
              onBackToList={() => setIsMobileViewingChat(false)}
            />
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
