import React from "react";
import Badge, { BadgeVariant } from "@/components/ui/Badge";
import { ActivityItem, ActivityStatus, ActivityType } from "@/types/activity";

export type ActivityListProps = {
  activities?: ActivityItem[];
  isLoading?: boolean;
  emptyMessage?: string;
};

const statusBadgeMap: Record<ActivityStatus, { variant: BadgeVariant; label: string }> = {
  completed: { variant: "success", label: "Completed" },
  in_progress: { variant: "neutral", label: "In Progress" },
  pending: { variant: "warning", label: "Pending" },
  failed: { variant: "danger", label: "Failed" },
};

const typeConfigMap: Record<ActivityType, { label: string; iconBg: string; icon: string }> = {
  ai_resolution: {
    label: "AI Resolution",
    iconBg: "bg-green-100 text-green-700",
    icon: "⚡",
  },
  conversation: {
    label: "Conversation",
    iconBg: "bg-blue-100 text-blue-700",
    icon: "💬",
  },
  lead: {
    label: "Lead",
    iconBg: "bg-purple-100 text-purple-700",
    icon: "👤",
  },
  system: {
    label: "System",
    iconBg: "bg-gray-100 text-gray-700",
    icon: "⚙️",
  },
};

export default function ActivityList({
  activities = [],
  isLoading = false,
  emptyMessage = "No recent activity recorded yet.",
}: ActivityListProps) {
  // State 1: Loading State (Skeleton Shimmer)
  if (isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="h-6 w-36 animate-pulse rounded-md bg-gray-200" />
          <div className="h-4 w-20 animate-pulse rounded-md bg-gray-200" />
        </div>
        <div className="divide-y divide-gray-100">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center justify-between py-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 animate-pulse rounded-full bg-gray-200 shrink-0" />
                <div className="space-y-2">
                  <div className="h-4 w-40 animate-pulse rounded-md bg-gray-200" />
                  <div className="h-3 w-64 animate-pulse rounded-md bg-gray-200" />
                </div>
              </div>
              <div className="h-6 w-20 animate-pulse rounded-full bg-gray-200 shrink-0" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // State 2: Empty State
  if (activities.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 sm:p-12 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600">
          <svg
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z"
            />
          </svg>
        </div>
        <h3 className="mt-4 text-base font-semibold text-gray-900">
          No Recent Activity
        </h3>
        <p className="mt-1 text-sm text-gray-500 max-w-sm mx-auto">
          {emptyMessage}
        </p>
      </div>
    );
  }

  // State 3: Populated State
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-gray-900">
            Recent Activity
          </h2>
          <p className="mt-0.5 text-xs text-gray-500">
            Real-time feed of automated customer communications and actions
          </p>
        </div>
        <span className="text-xs font-medium text-gray-400">
          {activities.length} items
        </span>
      </div>

      <div className="divide-y divide-gray-100">
        {activities.map((item) => {
          const statusInfo = statusBadgeMap[item.status];
          const typeInfo = typeConfigMap[item.type];

          return (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 transition-colors hover:bg-gray-50/50 -mx-2 px-2 rounded-lg"
            >
              {/* Left Column: Icon + Details */}
              <div className="flex items-start gap-3 min-w-0">
                {/* Type Icon Indicator */}
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base font-semibold ${typeInfo.iconBg}`}
                  aria-hidden="true"
                >
                  {typeInfo.icon}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-semibold text-gray-900 truncate">
                      {item.title}
                    </h3>
                    <span className="inline-flex items-center rounded-md bg-gray-50 px-1.5 py-0.5 text-xs font-medium text-gray-600 border border-gray-200/60">
                      {typeInfo.label}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-gray-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Right Column: Status Badge & Timestamp */}
              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 self-end sm:self-center pl-13 sm:pl-0">
                <Badge variant={statusInfo.variant}>
                  {statusInfo.label}
                </Badge>
                <time className="text-xs text-gray-400 whitespace-nowrap">
                  {item.timestamp}
                </time>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
