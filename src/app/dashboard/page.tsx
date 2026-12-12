"use client";

import Link from "next/link";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatsCard from "@/components/dashboard/StatsCard";
import ActivityList from "@/components/dashboard/ActivityList";
import ChannelIcon from "@/components/channels/ChannelIcon";
import { useOrganization } from "@/context/OrganizationContext";
import { mockConversations } from "@/data/mockConversations";
import { mockActivities } from "@/data/mockActivityData";
import { channelDefinitionMap } from "@/data/mockChannels";
import { ChannelType } from "@/types/channel";

export default function DashboardPage() {
  const { activeOrganization, organizationChannels } = useOrganization();
  const conversations = mockConversations.filter(
    (conversation) => conversation.organizationId === activeOrganization?.id
  );

  const activeConversations = conversations.filter(
    (conversation) => conversation.status === "active" || conversation.status === "pending"
  ).length;
  const unreadConversations = conversations.filter(
    (conversation) => conversation.unreadCount > 0
  ).length;
  const aiResolved = conversations.filter(
    (conversation) => conversation.status === "resolved" && conversation.isAiHandled
  ).length;
  const qualifiedLeads = conversations.filter(
    (conversation) =>
      conversation.customer.leadStatus === "qualified" ||
      conversation.customer.leadStatus === "new"
  ).length;
  const connectedChannels = organizationChannels.filter(
    (channel) => channel.status === "connected"
  ).length;

  const channelCounts = new Map<ChannelType, number>();
  conversations.forEach((conversation) => {
    channelCounts.set(conversation.channel, (channelCounts.get(conversation.channel) || 0) + 1);
  });
  const maxChannelCount = Math.max(...Array.from(channelCounts.values()), 1);

  const aiHandled = conversations.filter(
    (conversation) =>
      conversation.mode === "ai" ||
      (conversation.mode === "resolved" && conversation.isAiHandled)
  ).length;
  const humanHandled = Math.max(conversations.length - aiHandled, 0);
  const aiPercent = conversations.length ? Math.round((aiHandled / conversations.length) * 100) : 0;

  const statusCounts = {
    active: conversations.filter((conversation) => conversation.status === "active").length,
    pending: conversations.filter((conversation) => conversation.status === "pending").length,
    resolved: conversations.filter((conversation) => conversation.status === "resolved").length,
    archived: conversations.filter((conversation) => conversation.status === "archived").length,
  };
  const maxStatusCount = Math.max(...Object.values(statusCounts), 1);
  const todayCount = conversations.filter(
    (conversation) => !conversation.lastMessageTimestamp.toLowerCase().includes("yesterday")
  ).length;
  const yesterdayCount = conversations.length - todayCount;
  const maxTrendCount = Math.max(todayCount, yesterdayCount, 1);

  const recentConversations = [...conversations].slice(0, 5);

  const stats = [
    { title: "Total Conversations", value: conversations.length.toString(), description: "For this organization" },
    { title: "Active Conversations", value: activeConversations.toString(), description: "Active or awaiting action" },
    { title: "Unread Conversations", value: unreadConversations.toString(), description: "Require attention" },
    { title: "AI Resolved Conversations", value: aiResolved.toString(), description: `${conversations.length ? Math.round((aiResolved / conversations.length) * 100) : 0}% of total` },
    { title: "Total Leads", value: qualifiedLeads.toString(), description: "Qualified or new leads" },
    { title: "Connected Channels", value: connectedChannels.toString(), description: `${organizationChannels.length} channels enabled` },
  ];

  return (
    <DashboardShell>
      <div className="space-y-6">
        <section>
          <p className="text-sm font-medium text-green-700">{activeOrganization?.name}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900">Communication overview</h1>
          <p className="mt-1 text-sm text-gray-500">A real-time view of this organization&apos;s customer conversations.</p>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((stat) => (
            <StatsCard key={stat.title} title={stat.title} value={stat.value} description={stat.description} />
          ))}
        </section>

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 xl:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-gray-900">Conversations by channel</h2>
                <p className="mt-1 text-xs text-gray-500">Distribution across active mock conversations</p>
              </div>
              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">{conversations.length} total</span>
            </div>
            {channelCounts.size > 0 ? (
              <div className="mt-5 space-y-4">
                {Array.from(channelCounts.entries()).map(([channel, count]) => {
                  const definition = channelDefinitionMap[channel as keyof typeof channelDefinitionMap];
                  return (
                    <div key={channel} className="grid grid-cols-[120px_1fr_36px] items-center gap-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <ChannelIcon type={channel} size="sm" />
                        <span className="truncate text-xs font-medium text-gray-700">{definition?.name || channel}</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                        <div className="h-full rounded-full bg-green-600 transition-[width]" style={{ width: `${(count / maxChannelCount) * 100}%` }} />
                      </div>
                      <span className="text-right text-xs font-semibold text-gray-700">{count}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-8 text-sm text-gray-500">No conversations for this organization.</p>
            )}
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="text-base font-semibold text-gray-900">AI vs Human</h2>
            <p className="mt-1 text-xs text-gray-500">Handling mode distribution</p>
            <div className="mt-6 flex items-center gap-5">
              <div
                className="relative h-28 w-28 shrink-0 rounded-full"
                style={{
                  background: `conic-gradient(#15803d 0 ${aiPercent}%, #93c5fd ${aiPercent}% 100%)`,
                }}
                aria-label={`${aiPercent}% AI handled, ${100 - aiPercent}% human handled`}
              >
                <div className="absolute inset-[18px] flex flex-col items-center justify-center rounded-full bg-white">
                  <span className="text-lg font-bold text-gray-900">{aiPercent}%</span>
                  <span className="text-[10px] text-gray-400">AI</span>
                </div>
              </div>
              <div className="space-y-3 text-xs">
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-green-700" /><span className="text-gray-600">AI handled</span><strong className="ml-auto text-gray-900">{aiHandled}</strong></div>
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-blue-300" /><span className="text-gray-600">Human handled</span><strong className="ml-auto text-gray-900">{humanHandled}</strong></div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-5">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 xl:col-span-2">
            <h2 className="text-base font-semibold text-gray-900">Conversation status</h2>
            <p className="mt-1 text-xs text-gray-500">Current mock state</p>
            <div className="mt-5 space-y-3">
              {Object.entries(statusCounts).map(([status, count]) => (
                <div key={status}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="capitalize text-gray-600">{status}</span>
                    <span className="font-semibold text-gray-900">{count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-100">
                    <div className="h-full rounded-full bg-green-500" style={{ width: `${(count / maxStatusCount) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 border-t border-gray-100 pt-4">
              <p className="text-xs font-semibold text-gray-700">Recent activity</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {[
                  { label: "Today", count: todayCount },
                  { label: "Yesterday", count: yesterdayCount },
                ].map((point) => (
                  <div key={point.label}>
                    <div className="mb-1 flex items-center justify-between text-[10px] text-gray-500">
                      <span>{point.label}</span>
                      <span className="font-semibold text-gray-700">{point.count}</span>
                    </div>
                    <div className="h-12 flex items-end rounded-lg bg-gray-50 px-2 pb-1">
                      <div className="w-full rounded-sm bg-green-500" style={{ height: `${(point.count / maxTrendCount) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 xl:col-span-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-gray-900">Channel performance</h2>
                <p className="mt-1 text-xs text-gray-500">Enabled channels for this workspace</p>
              </div>
            </div>
            {organizationChannels.length > 0 ? (
              <div className="mt-4 divide-y divide-gray-100">
                {organizationChannels.map((channel) => {
                  const definition = channelDefinitionMap[channel.channelType];
                  const channelConversations = conversations.filter((conversation) => conversation.channel === channel.channelType);
                  const resolved = channelConversations.filter((conversation) => conversation.status === "resolved").length;
                  const unread = channelConversations.reduce((total, conversation) => total + conversation.unreadCount, 0);
                  const resolutionRate = channelConversations.length ? Math.round((resolved / channelConversations.length) * 100) : 0;
                  return (
                    <div key={channel.channelType} className="grid grid-cols-[1fr_auto] items-center gap-3 py-3 sm:grid-cols-[1fr_70px_70px_90px]">
                      <div className="flex items-center gap-2">
                        <ChannelIcon type={channel.channelType} size="sm" />
                        <div>
                          <p className="text-xs font-semibold text-gray-800">{definition.name}</p>
                          <p className="mt-0.5 text-[10px] capitalize text-gray-400">{channel.status.replace("_", " ")}</p>
                        </div>
                      </div>
                      <div className="hidden text-center sm:block"><p className="text-xs font-semibold text-gray-800">{channelConversations.length}</p><p className="text-[10px] text-gray-400">Chats</p></div>
                      <div className="hidden text-center sm:block"><p className="text-xs font-semibold text-gray-800">{unread}</p><p className="text-[10px] text-gray-400">Unread</p></div>
                      <div className="text-right"><p className="text-xs font-semibold text-green-700">{resolutionRate}%</p><p className="text-[10px] text-gray-400">Resolved</p></div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-8 text-sm text-gray-500">No channels enabled. Add one from the Channels page.</p>
            )}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-5">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 xl:col-span-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-gray-900">Recent conversations</h2>
                <p className="mt-1 text-xs text-gray-500">Latest customer activity</p>
              </div>
              <Link href="/dashboard/conversations" className="text-xs font-semibold text-green-700 hover:text-green-800">Open inbox</Link>
            </div>
            {recentConversations.length > 0 ? (
              <div className="mt-3 divide-y divide-gray-100">
                {recentConversations.map((conversation) => (
                  <Link key={conversation.id} href="/dashboard/conversations" className="flex items-center gap-3 py-3 transition-colors hover:bg-gray-50/70">
                    <ChannelIcon type={conversation.channel} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-gray-900">{conversation.customer.name}</p>
                      <p className="mt-0.5 truncate text-xs text-gray-500">{conversation.lastMessage}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[10px] capitalize text-gray-500">{conversation.status}</p>
                      <p className="mt-0.5 text-[10px] text-gray-400">{conversation.lastMessageTimestamp}</p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-8 text-sm text-gray-500">No recent conversations.</p>
            )}
          </div>

          <div className="xl:col-span-2">
            <ActivityList activities={mockActivities} />
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
