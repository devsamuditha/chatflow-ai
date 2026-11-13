import { ActivityItem } from "@/types/activity";

export const mockActivities: ActivityItem[] = [
  {
    id: "act-1",
    title: "AI Resolution: Order Tracking Query",
    description: "AI bot resolved customer order status inquiry on WhatsApp without human intervention.",
    timestamp: "5m ago",
    status: "completed",
    type: "ai_resolution",
  },
  {
    id: "act-2",
    title: "New Lead Captured: Sarah Jenkins",
    description: "Enterprise inquiry for 50+ agent seats captured via website chat widget.",
    timestamp: "18m ago",
    status: "in_progress",
    type: "lead",
  },
  {
    id: "act-3",
    title: "Support Escalation: Alex Rivera",
    description: "Custom webhook configuration question transferred to technical support specialist.",
    timestamp: "42m ago",
    status: "pending",
    type: "conversation",
  },
  {
    id: "act-4",
    title: "AI Resolution: Password Reset",
    description: "Customer guided through multi-tenant account recovery via email verification.",
    timestamp: "1h ago",
    status: "completed",
    type: "ai_resolution",
  },
  {
    id: "act-5",
    title: "WhatsApp API Delivery Alert",
    description: "Temporary webhook delivery delay resolved automatically by retry worker.",
    timestamp: "2h ago",
    status: "failed",
    type: "system",
  },
];
