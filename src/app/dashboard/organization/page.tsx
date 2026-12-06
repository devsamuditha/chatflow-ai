"use client";

import React, { useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Badge, { BadgeVariant } from "@/components/ui/Badge";
import { IndustryType, OrganizationRole } from "@/types/organization";
import { useOrganization } from "@/context/OrganizationContext";

const industryOptions: IndustryType[] = [
  "Travel & Tourism",
  "Retail & E-commerce",
  "Education",
  "Healthcare",
  "Hospitality",
  "Software & Technology",
  "Other",
];

const roleBadgeMap: Record<OrganizationRole, { variant: BadgeVariant; label: string }> = {
  owner: { variant: "success", label: "Owner" },
  admin: { variant: "neutral", label: "Admin" },
  manager: { variant: "neutral", label: "Manager" },
  agent: { variant: "warning", label: "Agent" },
};

function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getOrgInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "O";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

interface OrgFormErrors {
  name?: string;
  slug?: string;
  industry?: string;
  website?: string;
}

export default function OrganizationPage() {
  const {
    currentUser,
    organizations,
    userOrgViews,
    activeOrganization,
    activeRole,
    setActiveOrgId,
    createOrganization,
    updateOrganization,
  } = useOrganization();

  // Role-based editing permissions: Owner & Admin can edit; Manager & Agent have read-only access
  const canEdit = activeRole === "owner" || activeRole === "admin";

  // Editing State
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editIndustry, setEditIndustry] = useState<IndustryType>("Software & Technology");
  const [editWebsite, setEditWebsite] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editErrors, setEditErrors] = useState<OrgFormErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  // Creation Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createSlug, setCreateSlug] = useState("");
  const [isCreateSlugManual, setIsCreateSlugManual] = useState(false);
  const [createIndustry, setCreateIndustry] = useState<IndustryType>("Software & Technology");
  const [createWebsite, setCreateWebsite] = useState("");
  const [createDescription, setCreateDescription] = useState("");
  const [createErrors, setCreateErrors] = useState<OrgFormErrors>({});
  const [isCreating, setIsCreating] = useState(false);

  // Feedback Notification Banner
  const [feedbackMessage, setFeedbackMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // ---------------------------------------------------------------------------
  // Validation for Updating Organization
  // ---------------------------------------------------------------------------
  const validateEditForm = (): boolean => {
    const newErrors: OrgFormErrors = {};

    if (!editName.trim()) {
      newErrors.name = "Organization name is required.";
    } else if (editName.trim().length < 2) {
      newErrors.name = "Organization name must be at least 2 characters.";
    }

    const cleanSlug = editSlug.trim().toLowerCase();
    const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

    if (!cleanSlug) {
      newErrors.slug = "Organization slug is required.";
    } else if (cleanSlug.length < 2) {
      newErrors.slug = "Slug must be at least 2 characters.";
    } else if (!slugRegex.test(cleanSlug)) {
      newErrors.slug = "Slug can only contain lowercase letters, numbers, and hyphens.";
    } else {
      // Slug must be unique across all organizations, excluding the currently edited organization
      const isDuplicate = organizations.some(
        (org) =>
          org.id !== activeOrganization?.id &&
          org.slug.toLowerCase() === cleanSlug
      );
      if (isDuplicate) {
        newErrors.slug = `The slug '${cleanSlug}' is already taken by another organization.`;
      }
    }

    if (editWebsite.trim()) {
      const urlRegex = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;
      if (!urlRegex.test(editWebsite.trim())) {
        newErrors.website = "Please enter a valid website URL (e.g. https://example.com).";
      }
    }

    setEditErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleStartEditing = () => {
    if (!canEdit || !activeOrganization) return;
    setEditName(activeOrganization.name);
    setEditSlug(activeOrganization.slug);
    setEditIndustry(activeOrganization.industry);
    setEditWebsite(activeOrganization.website || "");
    setEditDescription(activeOrganization.description || "");
    setEditErrors({});
    setIsEditing(true);
  };

  const handleCancelEditing = () => {
    if (activeOrganization) {
      setEditName(activeOrganization.name);
      setEditSlug(activeOrganization.slug);
      setEditIndustry(activeOrganization.industry);
      setEditWebsite(activeOrganization.website || "");
      setEditDescription(activeOrganization.description || "");
    }
    setEditErrors({});
    setIsEditing(false);
  };

  const handleSaveEdit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSaving || !activeOrganization) return;

    if (!canEdit) {
      setFeedbackMessage({
        type: "error",
        text: "You do not have permission to modify this organization.",
      });
      return;
    }

    if (!validateEditForm()) return;

    setIsSaving(true);
    setFeedbackMessage(null);

    setTimeout(() => {
      const updated = updateOrganization(activeOrganization.id, {
        name: editName.trim(),
        slug: editSlug.trim().toLowerCase(),
        industry: editIndustry,
        website: editWebsite.trim() ? editWebsite.trim() : undefined,
        description: editDescription.trim() ? editDescription.trim() : undefined,
      });

      setIsSaving(false);
      setIsEditing(false);

      if (updated) {
        setFeedbackMessage({
          type: "success",
          text: `Organization settings for "${updated.name}" updated successfully!`,
        });
      }
    }, 700);
  };

  // ---------------------------------------------------------------------------
  // Validation for Creating New Organization
  // ---------------------------------------------------------------------------
  const validateCreateForm = (): boolean => {
    const newErrors: OrgFormErrors = {};

    if (!createName.trim()) {
      newErrors.name = "Organization name is required.";
    } else if (createName.trim().length < 2) {
      newErrors.name = "Organization name must be at least 2 characters.";
    }

    const cleanSlug = createSlug.trim().toLowerCase();
    const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

    if (!cleanSlug) {
      newErrors.slug = "Organization slug is required.";
    } else if (cleanSlug.length < 2) {
      newErrors.slug = "Slug must be at least 2 characters.";
    } else if (!slugRegex.test(cleanSlug)) {
      newErrors.slug = "Slug can only contain lowercase letters, numbers, and hyphens.";
    } else {
      const isDuplicate = organizations.some(
        (org) => org.slug.toLowerCase() === cleanSlug
      );
      if (isDuplicate) {
        newErrors.slug = `The slug '${cleanSlug}' is already taken. Please choose another.`;
      }
    }

    if (createWebsite.trim()) {
      const urlRegex = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;
      if (!urlRegex.test(createWebsite.trim())) {
        newErrors.website = "Please enter a valid website URL.";
      }
    }

    setCreateErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isCreating) return;

    if (!validateCreateForm()) return;

    setIsCreating(true);

    setTimeout(() => {
      const newOrg = createOrganization({
        name: createName.trim(),
        slug: createSlug.trim().toLowerCase(),
        industry: createIndustry,
        website: createWebsite.trim() || undefined,
        description: createDescription.trim() || undefined,
      });

      setIsCreating(false);
      setIsCreateModalOpen(false);
      setCreateName("");
      setCreateSlug("");
      setIsCreateSlugManual(false);
      setCreateIndustry("Software & Technology");
      setCreateWebsite("");
      setCreateDescription("");
      setCreateErrors({});

      setFeedbackMessage({
        type: "success",
        text: `Organization "${newOrg.name}" created! Switched to active workspace as Owner.`,
      });
    }, 800);
  };

  return (
    <DashboardShell>
      <div className="max-w-6xl mx-auto space-y-8 pb-12">
        {/* Page Header */}
        <div className="border-b border-gray-200 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                Organization Settings
              </h1>
              <p className="mt-1.5 text-sm text-gray-500">
                Manage workspace profile, web identifiers, and configuration for the active workspace.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500 hidden sm:inline">
                Signed in as: <strong className="text-gray-700 font-semibold">{currentUser.name}</strong>
              </span>
              {activeRole && (
                <Badge variant={roleBadgeMap[activeRole].variant}>
                  Your Role: {roleBadgeMap[activeRole].label}
                </Badge>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsCreateModalOpen(true)}
                className="gap-1 text-xs"
              >
                <span>+</span>
                <span>New Organization</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Read-Only Access Permission Notice (Shown when role is not Owner or Admin) */}
        {!canEdit && activeRole && (
          <div
            role="status"
            className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 sm:p-5 text-sm text-amber-950 shadow-xs flex items-start gap-3"
          >
            <span className="text-xl shrink-0" aria-hidden="true">🔒</span>
            <div className="space-y-1">
              <p className="font-semibold text-amber-950">
                Read-Only Access ({roleBadgeMap[activeRole].label})
              </p>
              <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
                You have read-only access to this workspace as a <strong>{roleBadgeMap[activeRole].label}</strong>. 
                Only Workspace <strong>Owners</strong> and <strong>Administrators</strong> have permission to modify organization name, slug, and settings.
              </p>
              <p className="text-xs text-amber-800 font-medium pt-0.5">
                Frontend Demonstration Notice: In production, access is enforced via server-side authorization policies.
              </p>
            </div>
          </div>
        )}

        {/* Feedback Message Banner */}
        {feedbackMessage && (
          <div
            role="status"
            className={`rounded-xl border p-4 text-sm flex items-center justify-between shadow-xs ${
              feedbackMessage.type === "success"
                ? "border-green-200 bg-green-50 text-green-900"
                : "border-red-200 bg-red-50 text-red-900"
            }`}
          >
            <div className="flex items-center gap-2">
              <svg
                className={`h-5 w-5 shrink-0 ${
                  feedbackMessage.type === "success"
                    ? "text-green-700"
                    : "text-red-700"
                }`}
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
              <span className="text-xs sm:text-sm font-medium">
                {feedbackMessage.text}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackMessage(null)}
              className="text-gray-500 hover:text-gray-700 font-semibold text-xs ml-4"
              aria-label="Dismiss feedback"
            >
              &times;
            </button>
          </div>
        )}

        {!activeOrganization ? (
          /* Empty State if user belongs to 0 organizations */
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center shadow-xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400 text-2xl">
              🏢
            </div>
            <h2 className="mt-4 text-base font-semibold text-gray-800">
              No Active Organization
            </h2>
            <p className="mt-1 text-sm text-gray-500 max-w-sm mx-auto">
              You are not currently a member of any workspace. Create your first organization to get started.
            </p>
            <div className="mt-6">
              <Button
                type="button"
                variant="primary"
                onClick={() => setIsCreateModalOpen(true)}
              >
                Create an Organization
              </Button>
            </div>
          </div>
        ) : (
          /* Main Layout: Settings Section (Left 8 cols) & Organization Directory (Right 4 cols) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* ============================================================= */}
            {/* Left 8 Cols: Active Organization Settings & Information */}
            {/* ============================================================= */}
            <div className="lg:col-span-8 space-y-6">
              {/* Card 1: General Information */}
              <div key={activeOrganization.id} className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5 mb-6">
                  <div className="flex items-center gap-3.5">
                    <div
                      aria-hidden="true"
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-700 font-bold text-white text-base shadow-xs"
                    >
                      {getOrgInitials(activeOrganization.name)}
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-gray-900 leading-tight">
                        {activeOrganization.name}
                      </h2>
                      <p className="text-xs font-mono text-gray-500 mt-0.5">
                        /{activeOrganization.slug}
                      </p>
                    </div>
                  </div>

                  {/* Edit Toggle Button */}
                  {!isEditing ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleStartEditing}
                      disabled={!canEdit}
                      aria-label="Edit general organization settings"
                      className="shrink-0 text-xs"
                    >
                      Edit details
                    </Button>
                  ) : (
                    <span className="text-xs font-medium text-green-700 bg-green-50 px-2.5 py-1 rounded-md border border-green-200/60 shrink-0">
                      Editing active workspace
                    </span>
                  )}
                </div>

                {!isEditing ? (
                  /* View Mode: General Information */
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <span className="text-xs font-medium text-gray-400 block uppercase tracking-wider">
                          Organization Name
                        </span>
                        <p className="text-sm font-semibold text-gray-900 mt-1">
                          {activeOrganization.name}
                        </p>
                      </div>

                      <div>
                        <span className="text-xs font-medium text-gray-400 block uppercase tracking-wider">
                          Workspace Slug
                        </span>
                        <p className="text-sm font-mono text-gray-800 mt-1">
                          /{activeOrganization.slug}
                        </p>
                      </div>

                      <div>
                        <span className="text-xs font-medium text-gray-400 block uppercase tracking-wider">
                          Industry
                        </span>
                        <p className="text-sm font-medium text-gray-900 mt-1">
                          {activeOrganization.industry}
                        </p>
                      </div>

                      <div>
                        <span className="text-xs font-medium text-gray-400 block uppercase tracking-wider">
                          Website
                        </span>
                        {activeOrganization.website ? (
                          <a
                            href={activeOrganization.website}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm font-medium text-green-700 hover:underline mt-1 block truncate"
                          >
                            {activeOrganization.website}
                          </a>
                        ) : (
                          <span className="text-sm text-gray-400 mt-1 block">
                            Not provided
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-gray-100">
                      <span className="text-xs font-medium text-gray-400 block uppercase tracking-wider">
                        Business Description
                      </span>
                      <p className="text-sm text-gray-600 leading-relaxed mt-1">
                        {activeOrganization.description || "No description provided for this organization."}
                      </p>
                    </div>
                  </div>
                ) : (
                  /* Edit Mode Form */
                  <form onSubmit={handleSaveEdit} noValidate className="space-y-5">
                    <Input
                      id="edit-name"
                      name="name"
                      type="text"
                      label="Organization / Business Name"
                      placeholder="e.g. Acme Corporation"
                      required
                      value={editName}
                      disabled={isSaving}
                      error={editErrors.name}
                      onChange={(e) => {
                        setEditName(e.target.value);
                        if (editErrors.name) {
                          setEditErrors((prev) => ({ ...prev, name: undefined }));
                        }
                      }}
                    />

                    <Input
                      id="edit-slug"
                      name="slug"
                      type="text"
                      label="Workspace Slug (URL identifier)"
                      placeholder="e.g. acme-corporation"
                      required
                      value={editSlug}
                      disabled={isSaving}
                      error={editErrors.slug}
                      helperText="Slug must be unique and contain only lowercase letters, numbers, and hyphens."
                      onChange={(e) => {
                        setEditSlug(e.target.value);
                        if (editErrors.slug) {
                          setEditErrors((prev) => ({ ...prev, slug: undefined }));
                        }
                      }}
                    />

                    <div>
                      <label
                        htmlFor="edit-industry"
                        className="block text-sm font-medium text-gray-700 mb-1.5"
                      >
                        Industry <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="edit-industry"
                        name="industry"
                        value={editIndustry}
                        disabled={isSaving}
                        onChange={(e) =>
                          setEditIndustry(e.target.value as IndustryType)
                        }
                        className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 transition-colors focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20 disabled:bg-gray-50"
                      >
                        {industryOptions.map((ind) => (
                          <option key={ind} value={ind}>
                            {ind}
                          </option>
                        ))}
                      </select>
                    </div>

                    <Input
                      id="edit-website"
                      name="website"
                      type="url"
                      label="Business Website (Optional)"
                      placeholder="https://example.com"
                      value={editWebsite}
                      disabled={isSaving}
                      error={editErrors.website}
                      onChange={(e) => {
                        setEditWebsite(e.target.value);
                        if (editErrors.website) {
                          setEditErrors((prev) => ({ ...prev, website: undefined }));
                        }
                      }}
                    />

                    <div>
                      <label
                        htmlFor="edit-description"
                        className="block text-sm font-medium text-gray-700 mb-1.5"
                      >
                        Business Description (Optional)
                      </label>
                      <textarea
                        id="edit-description"
                        name="description"
                        rows={3}
                        placeholder="Briefly describe what your business does..."
                        value={editDescription}
                        disabled={isSaving}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 transition-colors focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20 disabled:bg-gray-50"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                      <Button
                        type="button"
                        variant="outline"
                        size="md"
                        onClick={handleCancelEditing}
                        disabled={isSaving}
                      >
                        Cancel
                      </Button>

                      <Button
                        type="submit"
                        variant="primary"
                        size="md"
                        isLoading={isSaving}
                      >
                        Save changes
                      </Button>
                    </div>
                  </form>
                )}
              </div>

              {/* Card 2: Organization Information & Metadata */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-xs">
                <div className="border-b border-gray-100 pb-3 mb-5">
                  <h3 className="text-base font-semibold text-gray-900">
                    Workspace Information & Metadata
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Immutable technical attributes and membership statistics.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-gray-50/70 p-3.5 rounded-xl border border-gray-100">
                    <span className="text-[11px] font-medium text-gray-400 block uppercase tracking-wider">
                      Organization ID (Read-only)
                    </span>
                    <span className="font-mono text-xs text-gray-800 font-semibold mt-1 block">
                      {activeOrganization.id}
                    </span>
                  </div>

                  <div className="bg-gray-50/70 p-3.5 rounded-xl border border-gray-100">
                    <span className="text-[11px] font-medium text-gray-400 block uppercase tracking-wider">
                      Created Date
                    </span>
                    <span className="text-xs text-gray-800 font-semibold mt-1 block">
                      {activeOrganization.createdAt}
                    </span>
                  </div>

                  <div className="bg-gray-50/70 p-3.5 rounded-xl border border-gray-100">
                    <span className="text-[11px] font-medium text-gray-400 block uppercase tracking-wider">
                      Your Membership Role
                    </span>
                    <div className="mt-1 flex items-center gap-1.5">
                      {activeRole && (
                        <Badge variant={roleBadgeMap[activeRole].variant}>
                          {roleBadgeMap[activeRole].label}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="bg-gray-50/70 p-3.5 rounded-xl border border-gray-100">
                    <span className="text-[11px] font-medium text-gray-400 block uppercase tracking-wider">
                      Total Member Count
                    </span>
                    <span className="text-xs text-gray-800 font-semibold mt-1 block">
                      {activeOrganization.memberCount} {activeOrganization.memberCount === 1 ? "User" : "Users"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ============================================================= */}
            {/* Right 4 Cols: Quick Workspace Switcher & Member Directory */}
            {/* ============================================================= */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
                  <h3 className="text-sm font-bold text-gray-900">
                    Your Workspaces ({userOrgViews.length})
                  </h3>
                  <span className="text-[11px] text-gray-500">
                    Click to switch
                  </span>
                </div>

                <div className="space-y-2">
                  {userOrgViews.map(({ organization, membership }) => {
                    const isActive = organization.id === activeOrganization.id;
                    const roleInfo = roleBadgeMap[membership.role];

                    return (
                      <button
                        key={organization.id}
                        type="button"
                        onClick={() => setActiveOrgId(organization.id)}
                        className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between gap-2.5 ${
                          isActive
                            ? "border-green-600 bg-green-50/60 shadow-xs ring-1 ring-green-600/20"
                            : "border-gray-200 bg-white hover:bg-gray-50 hover:border-gray-300"
                        }`}
                      >
                        <div className="min-w-0 flex items-center gap-2.5">
                          <div
                            aria-hidden="true"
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
                            <span className="block text-[10px] text-gray-400 font-mono truncate">
                              /{organization.slug}
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0">
                          <Badge variant={roleInfo.variant} className="text-[10px] px-1.5 py-0.5">
                            {roleInfo.label}
                          </Badge>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsCreateModalOpen(true)}
                    className="w-full text-xs"
                  >
                    + Create another organization
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* Create New Organization Modal Dialog */}
      {/* =================================================================== */}
      {isCreateModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-org-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs transition-opacity"
            onClick={() => setIsCreateModalOpen(false)}
            aria-hidden="true"
          />

          {/* Modal Panel */}
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 sm:p-8 shadow-xl border border-gray-200 z-10 space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 id="create-org-title" className="text-lg font-bold text-gray-900">
                Create New Organization
              </h2>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-lg p-1 rounded-md"
                aria-label="Close dialog"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} noValidate className="space-y-4">
              <Input
                id="create-name"
                name="name"
                type="text"
                label="Organization / Business Name"
                placeholder="e.g. Nexus Software"
                required
                value={createName}
                disabled={isCreating}
                error={createErrors.name}
                onChange={(e) => {
                  const val = e.target.value;
                  setCreateName(val);
                  if (createErrors.name) {
                    setCreateErrors((prev) => ({ ...prev, name: undefined }));
                  }
                  if (!isCreateSlugManual) {
                    const suggested = generateSlug(val);
                    setCreateSlug(suggested);
                    if (createErrors.slug) {
                      setCreateErrors((prev) => ({ ...prev, slug: undefined }));
                    }
                  }
                }}
              />

              <Input
                id="create-slug"
                name="slug"
                type="text"
                label="Workspace Slug"
                placeholder="e.g. nexus-software"
                required
                value={createSlug}
                disabled={isCreating}
                error={createErrors.slug}
                helperText="URL identifier: chatflow.ai/workspace/[slug]"
                onChange={(e) => {
                  setIsCreateSlugManual(true);
                  setCreateSlug(e.target.value);
                  if (createErrors.slug) {
                    setCreateErrors((prev) => ({ ...prev, slug: undefined }));
                  }
                }}
              />

              <div>
                <label
                  htmlFor="create-industry"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Industry <span className="text-red-500">*</span>
                </label>
                <select
                  id="create-industry"
                  name="industry"
                  value={createIndustry}
                  disabled={isCreating}
                  onChange={(e) =>
                    setCreateIndustry(e.target.value as IndustryType)
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 transition-colors focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20 disabled:bg-gray-50"
                >
                  {industryOptions.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                id="create-website"
                name="website"
                type="url"
                label="Website (Optional)"
                placeholder="https://nexus.example.com"
                value={createWebsite}
                disabled={isCreating}
                error={createErrors.website}
                onChange={(e) => {
                  setCreateWebsite(e.target.value);
                  if (createErrors.website) {
                    setCreateErrors((prev) => ({ ...prev, website: undefined }));
                  }
                }}
              />

              <div>
                <label
                  htmlFor="create-desc"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Description (Optional)
                </label>
                <textarea
                  id="create-desc"
                  name="description"
                  rows={2}
                  placeholder="Support goals or team description..."
                  value={createDescription}
                  disabled={isCreating}
                  onChange={(e) => setCreateDescription(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 transition-colors focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20 disabled:bg-gray-50"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => setIsCreateModalOpen(false)}
                  disabled={isCreating}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={isCreating}
                >
                  Create workspace
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
