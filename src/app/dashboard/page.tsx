import DashboardShell from "@/components/dashboard/DashboardShell";
import StatsCard, { type StatsCardProps } from "@/components/dashboard/StatsCard";
import ActivityList from "@/components/dashboard/ActivityList";
import { mockActivities } from "@/data/mockActivityData";

const statsData: StatsCardProps[] = [
  {
    title: "Total Conversations",
    value: "1,284",
    description: "+12.5% this month",
  },
  {
    title: "AI Resolved",
    value: "856",
    description: "66.6% resolution rate",
  },
  {
    title: "Active Leads",
    value: "124",
    description: "+8.2% this month",
  },
  {
    title: "Response Time",
    value: "32s",
    description: "Average response time",
  },
];

export default function DashboardPage() {
  return (
    <DashboardShell>
      <div className="space-y-8">
        {/* Welcome Section */}
        <section>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Welcome to ChatFlow AI
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Here&apos;s what&apos;s happening with your business today.
          </p>
        </section>

        {/* Statistics Cards */}
        <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {statsData.map((stat) => (
            <StatsCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              description={stat.description}
            />
          ))}
        </section>

        {/* Recent Activity Section */}
        <section>
          <ActivityList activities={mockActivities} />
        </section>
      </div>
    </DashboardShell>
  );
}
