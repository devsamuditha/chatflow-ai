export type ChannelType = "whatsapp" | "web" | "email";

export type SenderType = "customer" | "agent" | "ai";

export type ConversationStatus = "active" | "resolved" | "pending";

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
}

export interface ConversationThread {
  id: string;
  customer: CustomerInfo;
  channel: ChannelType;
  status: ConversationStatus;
  unreadCount: number;
  lastMessage: string;
  lastMessageTimestamp: string;
  isAiHandled: boolean;
  messages: Message[];
}
