export type StatsCardProps = {
  title: string;
  value: string;
  description: string;
};

export default function StatsCard({
  title,
  value,
  description,
}: StatsCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-sm">
      <p className="text-sm font-medium text-gray-500">{title}</p>

      <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900">
        {value}
      </h2>

      <p className="mt-2 text-sm font-medium text-green-600">{description}</p>
    </div>
  );
}
