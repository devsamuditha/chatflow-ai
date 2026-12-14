"use client";

import Link from "next/link";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useOrganization } from "@/context/OrganizationContext";

export default function AITrainingPagePlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  const { activeOrganization } = useOrganization();

  return (
    <DashboardShell>
      <section className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
        <p className="text-sm font-medium text-green-700">
          {activeOrganization?.name || "AI Training"}
        </p>
        <div className="mt-8 flex flex-col items-center py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-700">
            <svg
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M12 3l7 3v5c0 4.5-2.8 8.1-7 10-4.2-1.9-7-5.5-7-10V6l7-3z" />
              <path d="M9 12l2 2 4-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="mt-4 text-xl font-bold tracking-tight text-gray-900">
            {title}
          </h1>
          <p className="mt-2 max-w-lg text-sm leading-6 text-gray-500">
            {description}
          </p>
          <Link
            href="/dashboard/ai-training"
            className="mt-5 inline-flex rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2"
          >
            Open AI overview
          </Link>
        </div>
      </section>
    </DashboardShell>
  );
}
