"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  name: string;
  href: string;
}

const primaryNavItems: NavItem[] = [
  { name: "Dashboard", href: "/dashboard" },
  { name: "Conversations", href: "/dashboard/conversations" },
  { name: "Knowledge Base", href: "/dashboard/knowledge" },
  { name: "Channels", href: "/dashboard/channels" },
  { name: "Leads", href: "/dashboard/leads" },
];

const aiTrainingNavItems: NavItem[] = [
  { name: "AI Overview", href: "/dashboard/ai-training" },
  { name: "RAG Knowledge", href: "/dashboard/ai-training/knowledge" },
  { name: "Training Datasets", href: "/dashboard/ai-training/datasets" },
  { name: "Fine-Tuning", href: "/dashboard/ai-training/fine-tuning" },
  { name: "AI Playground", href: "/dashboard/ai-training/playground" },
  { name: "Evaluations", href: "/dashboard/ai-training/evaluations" },
  { name: "Model Management", href: "/dashboard/ai-training/models" },
];

const workspaceNavItems: NavItem[] = [
  { name: "Organization", href: "/dashboard/organization" },
  { name: "Team", href: "/dashboard/team" },
  { name: "Profile", href: "/dashboard/profile" },
  { name: "Settings", href: "/dashboard/settings" },
];

export type SidebarProps = {
  showCloseButton?: boolean;
  closeButtonRef?: React.Ref<HTMLButtonElement>;
  onClose?: () => void;
  onNavClick?: () => void;
};

export default function Sidebar({
  showCloseButton = false,
  closeButtonRef,
  onClose,
  onNavClick,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-64 min-h-screen overflow-y-auto bg-white border-r border-gray-200 p-5 flex flex-col">
      {/* Brand & Optional Close Button */}
      <div className="mb-10 flex items-center justify-between">
        <Link href="/dashboard" onClick={onNavClick} className="block">
          <h1 className="text-2xl font-bold text-green-700">
            ChatFlow AI
          </h1>
          <p className="text-sm text-gray-500">
            Customer Communication
          </p>
        </Link>

        {showCloseButton && (
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-green-600"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav aria-label="Main Navigation">
        <div className="space-y-5">
          {[primaryNavItems, aiTrainingNavItems, workspaceNavItems].map(
            (items, groupIndex) => (
              <div key={groupIndex}>
                {groupIndex === 1 && (
                  <p className="mb-2 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-400">
                    AI Training
                  </p>
                )}
                <ul className="space-y-1">
                  {items.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      (item.href !== "/dashboard" &&
                        item.href !== "/dashboard/ai-training" &&
                        pathname.startsWith(`${item.href}/`));

                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onNavClick}
                          aria-current={isActive ? "page" : undefined}
                          className={`block rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                            isActive
                              ? "bg-green-50 text-green-700"
                              : "text-gray-600 hover:bg-gray-50"
                          }`}
                        >
                          {item.name}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )
          )}
        </div>
      </nav>
    </aside>
  );
}
