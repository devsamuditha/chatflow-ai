export type ActivityStatus = "completed" | "in_progress" | "pending" | "failed";

export type ActivityType = "conversation" | "ai_resolution" | "lead" | "system";

export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  status: ActivityStatus;
  type: ActivityType;
}
