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

export type ChannelCategory =
  | "Messaging"
  | "Social"
  | "Email"
  | "Communication";

export type ChannelStatus =
  | "available"
  | "not_connected"
  | "connecting"
  | "connected"
  | "configuration_required"
  | "disconnected"
  | "error";

export interface ChannelDefinition {
  type: ChannelType;
  name: string;
  description: string;
  category: ChannelCategory;
  fields: ChannelConfigurationField[];
}

export interface ChannelConfigurationField {
  key: string;
  label: string;
  type?: "text" | "url" | "password";
  placeholder?: string;
  required?: boolean;
}

export interface OrganizationChannel {
  channelType: ChannelType;
  status: ChannelStatus;
  configuration: Record<string, string>;
  addedAt: string;
  connectedAt?: string;
}
