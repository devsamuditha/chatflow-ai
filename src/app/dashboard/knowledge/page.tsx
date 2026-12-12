"use client";

import DashboardShell from "@/components/dashboard/DashboardShell";
import Link from "next/link";

export default function KnowledgeBasePage() {
  return (
    <DashboardShell>
      <section className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-gray-900">Knowledge Base</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">Knowledge articles and AI training sources can be managed here in a future integration.</p>
        <Link href="/dashboard" className="mt-5 inline-flex rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-800">Return to dashboard</Link>
      </section>
    </DashboardShell>
  );
}
