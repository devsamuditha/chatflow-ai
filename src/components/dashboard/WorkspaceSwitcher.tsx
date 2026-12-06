"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Badge, { BadgeVariant } from "@/components/ui/Badge";
import { useOrganization } from "@/context/OrganizationContext";
import { OrganizationRole } from "@/types/organization";

const roleBadgeMap: Record<OrganizationRole, { variant: BadgeVariant; label: string }> = {
  owner: { variant: "success", label: "Owner" },
  admin: { variant: "neutral", label: "Admin" },
  manager: { variant: "neutral", label: "Manager" },
  agent: { variant: "warning", label: "Agent" },
};

function getOrgInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "O";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function WorkspaceSwitcher() {
  const {
    currentUser,
    userOrgViews,
    activeOrganization,
    activeRole,
    setActiveOrgId,
  } = useOrganization();

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close dropdown on click outside or Escape key
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelectOrg = (id: string) => {
    setActiveOrgId(id);
    setIsOpen(false);
    buttonRef.current?.focus();
  };

  const hasOrganizations = userOrgViews.length > 0;

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Switcher Button Trigger */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`Current workspace: ${
          activeOrganization?.name || "No workspace"
        }. Click to switch workspace.`}
        className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 sm:px-3 sm:py-2 text-left shadow-2xs hover:bg-gray-50/80 hover:border-gray-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-600 transition-colors"
      >
        {/* Organization Initials/Logo Placeholder */}
        <div
          aria-hidden="true"
          className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg bg-green-700 font-bold text-white text-xs shadow-xs"
        >
          {activeOrganization ? getOrgInitials(activeOrganization.name) : "—"}
        </div>

        {/* Organization Name & Role Preview */}
        <div className="min-w-0 max-w-[120px] sm:max-w-[180px] md:max-w-[210px] text-left">
          <span className="block truncate text-xs sm:text-sm font-semibold text-gray-900 leading-tight">
            {activeOrganization ? activeOrganization.name : "Select Organization"}
          </span>
          <span className="block text-[11px] text-gray-500 leading-tight">
            {activeRole ? (
              <span className="capitalize">{activeRole}</span>
            ) : (
              "No workspace"
            )}
          </span>
        </div>

        {/* Chevron Dropdown Indicator */}
        <svg
          className={`h-4 w-4 shrink-0 text-gray-400 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-green-700" : ""
          }`}
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="2"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          role="listbox"
          aria-label="Available Workspaces"
          className="absolute left-0 mt-2 w-72 sm:w-80 rounded-2xl bg-white p-2 shadow-xl border border-gray-200 z-50 animate-in fade-in zoom-in-95 duration-100"
        >
          {/* Dropdown Header */}
          <div className="px-3 py-2 border-b border-gray-100 mb-1">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
              Workspaces for
            </span>
            <span className="text-xs font-medium text-gray-700 truncate block">
              {currentUser.email}
            </span>
          </div>

          {/* List of Organizations */}
          <div className="max-h-60 overflow-y-auto space-y-1 py-1">
            {!hasOrganizations ? (
              /* Empty State */
              <div className="p-4 text-center">
                <p className="text-xs font-medium text-gray-600">
                  No organizations found
                </p>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Create your first workspace below.
                </p>
              </div>
            ) : (
              userOrgViews.map(({ organization, membership }) => {
                const isActive = organization.id === activeOrganization?.id;
                const roleInfo = roleBadgeMap[membership.role];

                return (
                  <button
                    key={organization.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onClick={() => handleSelectOrg(organization.id)}
                    className={`w-full text-left p-2.5 rounded-xl transition-all flex items-center justify-between gap-3 ${
                      isActive
                        ? "bg-green-50 text-green-950 font-medium border border-green-200/60"
                        : "hover:bg-gray-50 text-gray-700 border border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-bold text-xs ${
                          isActive
                            ? "bg-green-700 text-white"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {getOrgInitials(organization.name)}
                      </div>

                      <div className="min-w-0">
                        <span className="block text-xs font-semibold truncate text-gray-900">
                          {organization.name}
                        </span>
                        <span className="block text-[11px] text-gray-400 font-mono truncate">
                          /{organization.slug}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-1.5">
                      <Badge variant={roleInfo.variant} className="text-[10px] px-1.5 py-0.5">
                        {roleInfo.label}
                      </Badge>

                      {isActive && (
                        <svg
                          className="h-4 w-4 text-green-700"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth="2.5"
                          stroke="currentColor"
                          aria-hidden="true"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer Action: Manage or Create New Organization */}
          <div className="border-t border-gray-100 pt-1.5 mt-1">
            <Link
              href="/dashboard/organization"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-green-700 hover:bg-green-50 transition-colors"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-green-800 text-xs font-bold">
                +
              </span>
              <span>Manage & Create Organizations</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
