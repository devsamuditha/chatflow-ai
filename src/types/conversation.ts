export type ChannelType =
  | "whatsapp"
  | "website"
  | "email"
  | "messenger"
  | "instagram"
  | "telegram"
  | "sms"
  | "viber"
  | "slack"
  | "discord";

export type SenderType = "customer" | "agent" | "ai";

export type ConversationStatus = "active" | "resolved" | "pending" | "archived";

export type ConversationMode = "ai" | "human" | "waiting" | "resolved";

export type ConversationPriority = "low" | "normal" | "high" | "urgent";

export type MessageDeliveryStatus = "sent" | "delivered" | "read";

export interface Message {
  id: string;
  sender: SenderType;
  senderName?: string;
  text: string;
  timestamp: string;
  status?: MessageDeliveryStatus;
}

export interface CustomerInfo {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  avatar?: string;
  company?: string;
  location?: string;
  firstContactDate?: string;
  totalConversations?: number;
  tags?: string[];
  leadStatus?: "new" | "qualified" | "customer" | "inactive";
  internalNotes?: string;
}

export interface ConversationAgent {
  id: string;
  name: string;
  initials: string;
  avatarColor?: string;
}

export interface ConversationThread {
  id: string;
  organizationId: string;
  customer: CustomerInfo;
  channel: ChannelType;
  status: ConversationStatus;
  mode: ConversationMode;
  priority: ConversationPriority;
  assignedAgent?: ConversationAgent;
  tags: string[];
  unreadCount: number;
  lastMessage: string;
  lastMessageTimestamp: string;
  isAiHandled: boolean;
  messages: Message[];
}
