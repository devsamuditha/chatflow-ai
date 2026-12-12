"use client";

import React, { createContext, useContext, useState, useMemo } from "react";
import {
  UserAccount,
  Organization,
  OrganizationMembership,
  OrganizationRole,
  UserOrganizationView,
  IndustryType,
  OrganizationUpdateData,
} from "@/types/organization";
import {
  mockCurrentUser,
  initialMockOrganizations,
  initialMockMemberships,
  buildUserOrganizationViews,
} from "@/data/mockOrganizations";
import { OrganizationChannel, ChannelType, ChannelStatus } from "@/types/channel";
import { initialOrganizationChannels } from "@/data/mockChannels";

export interface OrganizationContextType {
  currentUser: UserAccount;
  organizations: Organization[];
  memberships: OrganizationMembership[];
  userOrgViews: UserOrganizationView[];
  activeOrgId: string;
  activeOrganization: Organization | null;
  activeMembership: OrganizationMembership | null;
  activeRole: OrganizationRole | null;
  setActiveOrgId: (id: string) => boolean;
  createOrganization: (data: {
    name: string;
    slug: string;
    industry: IndustryType;
    website?: string;
    description?: string;
  }) => Organization;
  updateOrganization: (
    orgId: string,
    data: OrganizationUpdateData
  ) => Organization | null;
  organizationChannels: OrganizationChannel[];
  addOrganizationChannel: (channelType: ChannelType) => boolean;
  removeOrganizationChannel: (channelType: ChannelType) => void;
  updateOrganizationChannel: (
    channelType: ChannelType,
    data: {
      status?: ChannelStatus;
      configuration?: Record<string, string>;
    }
  ) => void;
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(
  undefined
);

export function OrganizationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [currentUser] = useState<UserAccount>(mockCurrentUser);
  const [organizations, setOrganizations] = useState<Organization[]>(
    initialMockOrganizations
  );
  const [memberships, setMemberships] = useState<OrganizationMembership[]>(
    initialMockMemberships
  );
  const [activeOrgId, setActiveOrgIdState] = useState<string>(
    initialMockOrganizations[0]?.id || ""
  );
  const [channelsByOrganization, setChannelsByOrganization] = useState<
    Record<string, OrganizationChannel[]>
  >(initialOrganizationChannels);

  // Derive composite user organization views strictly filtered to current user
  const userOrgViews = useMemo(() => {
    return buildUserOrganizationViews(currentUser.id, organizations, memberships);
  }, [currentUser.id, organizations, memberships]);

  // Find active organization & membership ensuring user belongs to it
  const { activeOrganization, activeMembership, activeRole } = useMemo(() => {
    const activeView = userOrgViews.find(
      (view) => view.organization.id === activeOrgId
    );

    if (activeView) {
      return {
        activeOrganization: activeView.organization,
        activeMembership: activeView.membership,
        activeRole: activeView.membership.role,
      };
    }

    // Fallback to first available organization if activeOrgId is invalid
    if (userOrgViews.length > 0 && userOrgViews[0]) {
      return {
        activeOrganization: userOrgViews[0].organization,
        activeMembership: userOrgViews[0].membership,
        activeRole: userOrgViews[0].membership.role,
      };
    }

    return {
      activeOrganization: null,
      activeMembership: null,
      activeRole: null,
    };
  }, [userOrgViews, activeOrgId]);

  // Safe setter preventing selection of organizations the user does not belong to
  const setActiveOrgId = (id: string): boolean => {
    const isMember = userOrgViews.some((view) => view.organization.id === id);
    if (!isMember) {
      console.warn(
        `[Security] User ${currentUser.id} does not have membership in organization ${id}. Switching blocked.`
      );
      return false;
    }

    setActiveOrgIdState(id);
    return true;
  };

  // Helper to create a new organization and assign owner membership
  const createOrganization = (data: {
    name: string;
    slug: string;
    industry: IndustryType;
    website?: string;
    description?: string;
  }): Organization => {
    const newOrgId = `org-${Date.now()}`;
    const newOrg: Organization = {
      id: newOrgId,
      name: data.name.trim(),
      slug: data.slug.trim().toLowerCase(),
      industry: data.industry,
      website: data.website?.trim() || undefined,
      description: data.description?.trim() || undefined,
      createdAt: "Today (Demo)",
      memberCount: 1,
    };

    const newMembership: OrganizationMembership = {
      id: `mem-${Date.now()}`,
      userId: currentUser.id,
      organizationId: newOrgId,
      role: "owner",
      joinedAt: "Today",
    };

    setOrganizations((prev) => [newOrg, ...prev]);
    setMemberships((prev) => [newMembership, ...prev]);
    setChannelsByOrganization((previous) => ({
      ...previous,
      [newOrgId]: [],
    }));
    setActiveOrgIdState(newOrgId);

    return newOrg;
  };

  // Helper to update an existing organization while preserving ID, createdAt, and memberships
  const updateOrganization = (
    orgId: string,
    data: OrganizationUpdateData
  ): Organization | null => {
    // 1. Check that orgId matches the current activeOrganization.id
    if (!activeOrganization || orgId !== activeOrganization.id) {
      console.warn(
        `[Security] Target organization ${orgId} does not match active organization ${activeOrganization?.id}. Update blocked.`
      );
      return null;
    }

    // 2. Existing organization lookup
    const existing = organizations.find((o) => o.id === orgId);
    if (!existing) {
      console.warn(`[OrganizationContext] Organization ${orgId} not found.`);
      return null;
    }

    // 3. Preserve ID, createdAt, memberCount
    const updatedOrg: Organization = {
      ...existing,
      name: data.name.trim(),
      slug: data.slug.trim().toLowerCase(),
      industry: data.industry,
      website: data.website?.trim() || undefined,
      description: data.description?.trim() || undefined,
    };

    // 4. Update in state
    setOrganizations((prev) =>
      prev.map((org) => (org.id === orgId ? updatedOrg : org))
    );

    return updatedOrg;
  };

  const organizationChannels = useMemo(() => {
    if (!activeOrganization) return [];
    return channelsByOrganization[activeOrganization.id] || [];
  }, [channelsByOrganization, activeOrganization]);

  const addOrganizationChannel = (channelType: ChannelType): boolean => {
    if (!activeOrganization) return false;
    const existing = (channelsByOrganization[activeOrganization.id] || []).some(
      (channel) => channel.channelType === channelType
    );
    if (existing) return false;

    setChannelsByOrganization((previous) => ({
      ...previous,
      [activeOrganization.id]: [
        ...(previous[activeOrganization.id] || []),
        {
          channelType,
          status: "configuration_required",
          configuration: {},
          addedAt: "Today",
        },
      ],
    }));
    return true;
  };

  const removeOrganizationChannel = (channelType: ChannelType): void => {
    if (!activeOrganization) return;
    setChannelsByOrganization((previous) => ({
      ...previous,
      [activeOrganization.id]: (previous[activeOrganization.id] || []).filter(
        (channel) => channel.channelType !== channelType
      ),
    }));
  };

  const updateOrganizationChannel = (
    channelType: ChannelType,
    data: {
      status?: ChannelStatus;
      configuration?: Record<string, string>;
    }
  ): void => {
    if (!activeOrganization) return;
    setChannelsByOrganization((previous) => ({
      ...previous,
      [activeOrganization.id]: (previous[activeOrganization.id] || []).map(
        (channel) =>
          channel.channelType === channelType
            ? {
                ...channel,
                ...data,
                configuration: data.configuration
                  ? { ...channel.configuration, ...data.configuration }
                  : channel.configuration,
                connectedAt:
                  data.status === "connected"
                    ? "Just now"
                    : channel.connectedAt,
              }
            : channel
      ),
    }));
  };

  const contextValue: OrganizationContextType = {
    currentUser,
    organizations,
    memberships,
    userOrgViews,
    activeOrgId: activeOrganization ? activeOrganization.id : "",
    activeOrganization,
    activeMembership,
    activeRole,
    setActiveOrgId,
    createOrganization,
    updateOrganization,
    organizationChannels,
    addOrganizationChannel,
    removeOrganizationChannel,
    updateOrganizationChannel,
  };

  return (
    <OrganizationContext.Provider value={contextValue}>
      {children}
    </OrganizationContext.Provider>
  );
}

export function useOrganization(): OrganizationContextType {
  const context = useContext(OrganizationContext);
  if (!context) {
    throw new Error(
      "useOrganization must be used within an OrganizationProvider"
    );
  }
  return context;
}
