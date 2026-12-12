import {
  ChannelDefinition,
  ChannelType,
  OrganizationChannel,
} from "@/types/channel";

export const channelDefinitions: ChannelDefinition[] = [
  {
    type: "whatsapp",
    name: "WhatsApp",
    description: "Support customers through their WhatsApp inbox.",
    category: "Messaging",
    fields: [
      { key: "businessPhone", label: "Business Phone Number", placeholder: "+1 555 000 0000", required: true },
      { key: "phoneNumberId", label: "Phone Number ID", required: true },
      { key: "businessAccountId", label: "Business Account ID", required: true },
    ],
  },
  {
    type: "website",
    name: "Website Chat",
    description: "Add an embedded chat widget to your website.",
    category: "Messaging",
    fields: [
      { key: "websiteName", label: "Website Name", required: true },
      { key: "websiteUrl", label: "Website URL", type: "url", placeholder: "https://example.com", required: true },
      { key: "widgetName", label: "Widget Name", required: true },
    ],
  },
  {
    type: "email",
    name: "Email",
    description: "Manage support conversations from a shared mailbox.",
    category: "Email",
    fields: [
      { key: "emailAddress", label: "Email Address", placeholder: "support@example.com", required: true },
      { key: "senderName", label: "Sender Name", required: true },
      { key: "mailboxName", label: "Mailbox Name", required: true },
    ],
  },
  {
    type: "messenger",
    name: "Facebook Messenger",
    description: "Reply to customers from your Facebook Page.",
    category: "Social",
    fields: [
      { key: "pageName", label: "Facebook Page Name", required: true },
      { key: "pageId", label: "Page ID", required: true },
      { key: "accessToken", label: "Access Token", type: "password", required: true },
      { key: "webhookToken", label: "Webhook Verification Token", type: "password", required: true },
    ],
  },
  {
    type: "instagram",
    name: "Instagram",
    description: "Connect direct messages from an Instagram Business account.",
    category: "Social",
    fields: [
      { key: "accountName", label: "Instagram Business Account", required: true },
      { key: "accountId", label: "Account ID", required: true },
      { key: "accessToken", label: "Access Token", type: "password", required: true },
      { key: "facebookPage", label: "Connected Facebook Page", required: true },
    ],
  },
  {
    type: "telegram",
    name: "Telegram",
    description: "Handle customer conversations through a Telegram bot.",
    category: "Messaging",
    fields: [
      { key: "botName", label: "Bot Name", required: true },
      { key: "botUsername", label: "Bot Username", placeholder: "@chatflow_bot", required: true },
      { key: "botToken", label: "Bot Token", type: "password", required: true },
    ],
  },
  {
    type: "sms",
    name: "SMS",
    description: "Provide support through text messages.",
    category: "Communication",
    fields: [
      { key: "provider", label: "Provider", required: true },
      { key: "senderId", label: "Sender ID", required: true },
      { key: "accountId", label: "Account ID", required: true },
      { key: "apiKey", label: "API Key", type: "password", required: true },
    ],
  },
  {
    type: "viber",
    name: "Viber",
    description: "Connect your Viber business account.",
    category: "Messaging",
    fields: [
      { key: "businessAccount", label: "Business Account", required: true },
      { key: "botName", label: "Bot Name", required: true },
      { key: "authToken", label: "Authentication Token", type: "password", required: true },
    ],
  },
  {
    type: "slack",
    name: "Slack",
    description: "Coordinate and route conversations through Slack.",
    category: "Communication",
    fields: [
      { key: "workspaceName", label: "Workspace Name", required: true },
      { key: "workspaceId", label: "Workspace ID", required: true },
      { key: "botName", label: "Bot Name", required: true },
      { key: "botToken", label: "Bot Token", type: "password", required: true },
    ],
  },
  {
    type: "discord",
    name: "Discord",
    description: "Support your community through a Discord server.",
    category: "Communication",
    fields: [
      { key: "serverName", label: "Server Name", required: true },
      { key: "serverId", label: "Server ID", required: true },
      { key: "botName", label: "Bot Name", required: true },
      { key: "botToken", label: "Bot Token", type: "password", required: true },
    ],
  },
];

export const channelDefinitionMap = Object.fromEntries(
  channelDefinitions.map((channel) => [channel.type, channel])
) as Record<ChannelType, ChannelDefinition>;

export const initialOrganizationChannels: Record<string, OrganizationChannel[]> = {
  "org-1": [
    organizationChannel("whatsapp", "connected"),
    organizationChannel("website", "configuration_required"),
    organizationChannel("instagram", "disconnected"),
  ],
  "org-2": [
    organizationChannel("email", "connected"),
    organizationChannel("messenger", "configuration_required"),
    organizationChannel("telegram", "disconnected"),
  ],
  "org-3": [
    organizationChannel("website", "connected"),
    organizationChannel("sms", "configuration_required"),
  ],
};

function organizationChannel(
  channelType: ChannelType,
  status: OrganizationChannel["status"]
): OrganizationChannel {
  return {
    channelType,
    status,
    configuration: {},
    addedAt: "Today",
  };
}
