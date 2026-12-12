"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import ChannelIcon from "@/components/channels/ChannelIcon";
import Button from "@/components/ui/Button";
import { ConversationStatus, ConversationThread } from "@/types/conversation";
import { ChannelType } from "@/types/channel";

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

export type ChatWindowProps = {
  conversation: ConversationThread | null;
  onSendMessage: (text: string) => void;
  onToggleStatus: (status: ConversationStatus) => void;
  onTakeOver: () => void;
  onReturnToAI: () => void;
  onAssignAgent: (agentId: string, name: string, initials: string) => void;
  onPriorityChange: (priority: ConversationThread["priority"]) => void;
  onTagsChange: (tags: string[]) => void;
  onBackToList?: () => void;
};

const agents = [
  { id: "agent-1", name: "Samu Kasari", initials: "SK" },
  { id: "agent-2", name: "Nina Patel", initials: "NP" },
  { id: "agent-3", name: "Marco Silva", initials: "MS" },
];

const aiSuggestions = [
  "Thanks for the details. I am checking this now and will share the next step shortly.",
  "I found a matching resolution for you. Please confirm if you would like me to continue.",
  "I understand the urgency. Let me review the account and get this resolved for you.",
];

function getInitials(name: string) {
  return name.split(" ").map((part) => part[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
}

export default function ChatWindow({
  conversation,
  onSendMessage,
  onToggleStatus,
  onTakeOver,
  onReturnToAI,
  onAssignAgent,
  onPriorityChange,
  onTagsChange,
  onBackToList,
}: ChatWindowProps) {
  const [replyText, setReplyText] = useState("");
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [internalNotes, setInternalNotes] = useState(conversation?.customer.internalNotes || "");
  const [customerTags, setCustomerTags] = useState<string[]>(conversation?.customer.tags || []);
  const [tagInput, setTagInput] = useState("");
  const [conversationTags, setConversationTags] = useState<string[]>(conversation?.tags || []);
  const [conversationTagInput, setConversationTagInput] = useState("");
  const [suggestionIndex, setSuggestionIndex] = useState(0);
  const [suggestionText, setSuggestionText] = useState(aiSuggestions[0]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation?.messages]);

  if (!conversation) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center bg-gray-50 px-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5z" /></svg>
        </div>
        <h2 className="mt-3 text-sm font-semibold text-gray-900">Select a conversation</h2>
        <p className="mt-1 max-w-xs text-xs text-gray-500">Choose a customer from the inbox to view messages and details.</p>
      </div>
    );
  }

  const handleSend = (event: FormEvent) => {
    event.preventDefault();
    if (!replyText.trim()) return;
    onSendMessage(replyText.trim());
    setReplyText("");
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (replyText.trim()) onSendMessage(replyText.trim());
      setReplyText("");
    }
  };

  const addTag = () => {
    const tag = tagInput.trim();
    if (!tag || customerTags.includes(tag)) return;
    setCustomerTags((previous) => [...previous, tag]);
    setTagInput("");
  };

  const addConversationTag = () => {
    const tag = conversationTagInput.trim();
    if (!tag || conversationTags.includes(tag)) return;
    const nextTags = [...conversationTags, tag];
    setConversationTags(nextTags);
    setConversationTagInput("");
    onTagsChange(nextTags);
  };

  const removeConversationTag = (tag: string) => {
    const nextTags = conversationTags.filter((item) => item !== tag);
    setConversationTags(nextTags);
    onTagsChange(nextTags);
  };

  const regenerateSuggestion = () => {
    const nextIndex = (suggestionIndex + 1) % aiSuggestions.length;
    setSuggestionIndex(nextIndex);
    setSuggestionText(aiSuggestions[nextIndex]);
  };

  const modeLabel =
    conversation.mode === "ai"
      ? "AI Handling"
      : conversation.mode === "waiting"
      ? "Waiting for Human"
      : conversation.mode === "resolved"
      ? "Resolved"
      : "Human Handling";

  return (
    <section className="flex h-full min-w-0 flex-1 bg-white">
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex min-h-[68px] items-center justify-between gap-3 border-b border-gray-200 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            {onBackToList && (
              <button type="button" onClick={onBackToList} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 md:hidden" aria-label="Back to conversation list">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
              </button>
            )}
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-semibold text-green-700">{getInitials(conversation.customer.name)}</div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-sm font-semibold text-gray-900">{conversation.customer.name}</h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">
                  <ChannelIcon type={conversation.channel} size="sm" />
                  {channelLabels[conversation.channel]}
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-gray-500">{conversation.customer.email || conversation.customer.phone}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className={`hidden rounded-full px-2.5 py-1 text-[10px] font-semibold sm:inline-flex ${
              conversation.mode === "ai" ? "bg-purple-50 text-purple-700" : conversation.mode === "waiting" ? "bg-amber-50 text-amber-700" : "bg-green-50 text-green-700"
            }`}>{modeLabel}</span>
            {conversation.mode === "human" ? (
              <Button type="button" variant="secondary" size="sm" onClick={() => {
                onReturnToAI();
                setFeedback("Conversation returned to AI handling.");
              }}>Return to AI</Button>
            ) : conversation.mode !== "resolved" ? (
              <Button type="button" size="sm" onClick={() => {
                onTakeOver();
                setFeedback("Human takeover complete. Samu is now assigned.");
              }}>Take over</Button>
            ) : null}
            {conversation.status === "resolved" ? (
              <Button type="button" variant="outline" size="sm" onClick={() => onToggleStatus("active")}>Reopen</Button>
            ) : (
              <Button type="button" variant="outline" size="sm" onClick={() => onToggleStatus("resolved")}>Resolve</Button>
            )}
            <button type="button" onClick={() => setDetailsOpen((open) => !open)} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-green-600" aria-label={detailsOpen ? "Hide customer details" : "Show customer details"} aria-expanded={detailsOpen}>
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="8" r="3" /><path d="M5 20c.5-4 3-6 7-6s6.5 2 7 6" /></svg>
            </button>
          </div>
        </header>

        {feedback && (
          <div role="status" className="border-b border-green-100 bg-green-50 px-4 py-2 text-xs text-green-700">
            {feedback}
            <button type="button" onClick={() => setFeedback(null)} className="ml-2 font-semibold">Dismiss</button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto bg-gray-50/50 px-4 py-5 sm:px-6">
          <div className="mx-auto max-w-3xl space-y-4">
            {conversation.messages.map((message) => {
              const isAgent = message.sender === "agent";
              const isAI = message.sender === "ai";
              return (
                <div key={message.id} className={`flex ${isAgent ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[88%] sm:max-w-[72%] ${isAgent ? "items-end" : "items-start"} flex flex-col`}>
                    <div className="mb-1 flex items-center gap-1.5 px-1 text-[10px] text-gray-500">
                      <span className="font-medium">{message.senderName || (isAgent ? "Support Agent" : "Customer")}</span>
                      {isAI && <span className="rounded bg-purple-100 px-1.5 py-0.5 font-semibold text-purple-700">AI</span>}
                      <span>{message.timestamp}</span>
                    </div>
                    <div className={`whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-6 ${
                      isAgent
                        ? "rounded-tr-sm bg-green-700 text-white"
                        : isAI
                        ? "rounded-tl-sm border border-purple-200 bg-purple-50 text-purple-950"
                        : "rounded-tl-sm border border-gray-200 bg-white text-gray-800"
                    }`}>{message.text}</div>
                    {isAgent && message.status && <span className="mt-1 px-1 text-[10px] capitalize text-gray-400">{message.status}</span>}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <footer className="border-t border-gray-200 p-3 sm:p-4">
          {(conversation.mode === "ai" || conversation.mode === "waiting") && (
            <div className="mb-3 rounded-xl border border-purple-200 bg-purple-50/70 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-purple-800">AI response suggestion</p>
                <button type="button" onClick={regenerateSuggestion} className="rounded-md px-2 py-1 text-[11px] font-medium text-purple-700 hover:bg-purple-100 focus:outline-none focus:ring-2 focus:ring-purple-500">Regenerate</button>
              </div>
              <textarea
                value={suggestionText}
                onChange={(event) => setSuggestionText(event.target.value)}
                rows={2}
                className="mt-2 w-full resize-none rounded-lg border border-purple-200 bg-white px-3 py-2 text-xs leading-5 text-gray-800 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                aria-label="Editable AI response suggestion"
              />
              <button
                type="button"
                onClick={() => {
                  setReplyText(suggestionText);
                  setFeedback("AI suggestion inserted into the composer.");
                }}
                className="mt-2 rounded-md bg-purple-700 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                Insert suggestion
              </button>
            </div>
          )}
          <form onSubmit={handleSend}>
            <div className="rounded-xl border border-gray-200 focus-within:border-green-600 focus-within:ring-2 focus-within:ring-green-600/20">
              <textarea
                rows={2}
                value={replyText}
                onChange={(event) => setReplyText(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Reply to ${conversation.customer.name}...`}
                className="w-full resize-none rounded-t-xl border-0 px-3.5 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
              />
              <div className="flex items-center justify-between border-t border-gray-100 px-2 py-2">
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => setReplyText((text) => `${text}📎 `)} className="rounded-md p-2 text-gray-500 hover:bg-gray-100" aria-label="Attach a file" title="Attach a file">
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M8 12.5l7-7a3 3 0 114.2 4.2l-8.5 8.5a5 5 0 01-7-7l8.5-8.5" /></svg>
                  </button>
                  <button type="button" onClick={() => setReplyText((text) => `${text}🙂 `)} className="rounded-md p-2 text-xs font-bold text-gray-500 hover:bg-gray-100" aria-label="Add emoji" title="Add emoji">SMILE</button>
                  <button type="button" onClick={() => setFeedback("Internal notes can be added from customer details.")} className="rounded-md px-2 py-1.5 text-xs font-medium text-gray-500 hover:bg-gray-100">Internal note</button>
                </div>
                <Button type="submit" size="sm" disabled={!replyText.trim()}>Send reply</Button>
              </div>
            </div>
          </form>
        </footer>
      </div>

      {detailsOpen && (
        <>
          <button
            type="button"
            onClick={() => setDetailsOpen(false)}
            className="fixed inset-0 z-[55] bg-gray-950/20 backdrop-blur-[1px] xl:hidden"
            aria-label="Close customer details"
          />
          <aside className="fixed inset-y-0 right-0 z-[60] w-[min(340px,90vw)] shrink-0 overflow-y-auto border-l border-gray-200 bg-white shadow-xl xl:relative xl:inset-auto xl:z-auto xl:w-[280px] xl:shadow-none">
          <div className="border-b border-gray-100 px-5 py-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900">Customer details</h3>
              <button type="button" onClick={() => setDetailsOpen(false)} className="rounded p-1 text-gray-400 hover:bg-gray-100" aria-label="Collapse customer details">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
          </div>
          <div className="space-y-5 px-5 py-4 text-xs">
            <div>
              <p className="font-semibold text-gray-900">{conversation.customer.name}</p>
              <p className="mt-1 text-gray-500">{conversation.customer.company || "Individual customer"}</p>
            </div>
            <dl className="space-y-2 text-gray-600">
              {conversation.customer.email && <div><dt className="text-gray-400">Email</dt><dd className="mt-0.5 break-all">{conversation.customer.email}</dd></div>}
              {conversation.customer.phone && <div><dt className="text-gray-400">Phone</dt><dd className="mt-0.5">{conversation.customer.phone}</dd></div>}
              {conversation.customer.location && <div><dt className="text-gray-400">Location</dt><dd className="mt-0.5">{conversation.customer.location}</dd></div>}
              <div><dt className="text-gray-400">First contact</dt><dd className="mt-0.5">{conversation.customer.firstContactDate || "Not recorded"}</dd></div>
              <div><dt className="text-gray-400">Total conversations</dt><dd className="mt-0.5">{conversation.customer.totalConversations || 1}</dd></div>
              <div><dt className="text-gray-400">Lead status</dt><dd className="mt-0.5 capitalize">{conversation.customer.leadStatus || "new"}</dd></div>
            </dl>
            <div className="space-y-3">
              <label className="block">
                <span className="mb-1 block font-medium text-gray-700">Assigned agent</span>
                <select
                  value={conversation.assignedAgent?.id || ""}
                  onChange={(event) => {
                    const agent = agents.find((item) => item.id === event.target.value);
                    if (agent) onAssignAgent(agent.id, agent.name, agent.initials);
                  }}
                  className="w-full rounded-lg border border-gray-200 px-2 py-1.5 text-xs focus:border-green-600 focus:outline-none"
                >
                  <option value="">Unassigned</option>
                  {agents.map((agent) => <option key={agent.id} value={agent.id}>{agent.name}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block font-medium text-gray-700">Priority</span>
                <select
                  value={conversation.priority}
                  onChange={(event) => onPriorityChange(event.target.value as ConversationThread["priority"])}
                  className="w-full rounded-lg border border-gray-200 px-2 py-1.5 text-xs capitalize focus:border-green-600 focus:outline-none"
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block font-medium text-gray-700">Status</span>
                <select
                  value={conversation.status}
                  onChange={(event) => onToggleStatus(event.target.value as ConversationStatus)}
                  className="w-full rounded-lg border border-gray-200 px-2 py-1.5 text-xs capitalize focus:border-green-600 focus:outline-none"
                >
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="resolved">Resolved</option>
                  <option value="archived">Archived</option>
                </select>
              </label>
            </div>
            <div>
              <p className="mb-2 font-medium text-gray-700">Conversation tags</p>
              <div className="flex flex-wrap gap-1.5">
                {conversationTags.map((tag) => (
                  <button key={tag} type="button" onClick={() => removeConversationTag(tag)} className="rounded-full bg-green-50 px-2 py-1 text-[10px] text-green-700 hover:bg-red-50 hover:text-red-600" title="Remove conversation tag">{tag}</button>
                ))}
              </div>
              <div className="mt-2 flex gap-1">
                <input value={conversationTagInput} onChange={(event) => setConversationTagInput(event.target.value)} onKeyDown={(event) => event.key === "Enter" && (event.preventDefault(), addConversationTag())} placeholder="Add tag" className="min-w-0 flex-1 rounded-lg border border-gray-200 px-2 py-1.5 text-xs focus:border-green-600 focus:outline-none" />
                <button type="button" onClick={addConversationTag} className="rounded-lg border border-gray-200 px-2 text-xs font-medium text-green-700 hover:bg-green-50">Add</button>
              </div>
            </div>
            <div>
              <p className="mb-2 font-medium text-gray-700">Tags</p>
              <div className="flex flex-wrap gap-1.5">
                {customerTags.map((tag) => (
                  <button key={tag} type="button" onClick={() => setCustomerTags((previous) => previous.filter((item) => item !== tag))} className="rounded-full bg-gray-100 px-2 py-1 text-[10px] text-gray-600 hover:bg-red-50 hover:text-red-600" title="Remove tag">{tag}</button>
                ))}
              </div>
              <div className="mt-2 flex gap-1">
                <input value={tagInput} onChange={(event) => setTagInput(event.target.value)} onKeyDown={(event) => event.key === "Enter" && (event.preventDefault(), addTag())} placeholder="Add tag" className="min-w-0 flex-1 rounded-lg border border-gray-200 px-2 py-1.5 text-xs focus:border-green-600 focus:outline-none" />
                <button type="button" onClick={addTag} className="rounded-lg border border-gray-200 px-2 text-xs font-medium text-green-700 hover:bg-green-50">Add</button>
              </div>
            </div>
            <div>
              <label htmlFor="internal-notes" className="mb-2 block font-medium text-gray-700">Internal notes</label>
              <textarea id="internal-notes" value={internalNotes} onChange={(event) => setInternalNotes(event.target.value)} rows={4} className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-xs leading-5 focus:border-green-600 focus:outline-none" />
            </div>
          </div>
        </aside>
        </>
      )}
    </section>
  );
}
