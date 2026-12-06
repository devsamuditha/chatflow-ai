import {
  UserAccount,
  Organization,
  OrganizationMembership,
  UserOrganizationView,
} from "@/types/organization";

export const mockCurrentUser: UserAccount = {
  id: "user-1",
  name: "Samu Kasari",
  email: "samu@chatflow.ai",
};

export const initialMockOrganizations: Organization[] = [
  {
    id: "org-1",
    name: "Acme Retail Solutions",
    slug: "acme-retail",
    industry: "Retail & E-commerce",
    website: "https://acmeretail.example.com",
    description:
      "Omnichannel retail brand providing automated customer support across WhatsApp and web storefronts.",
    createdAt: "Nov 02, 2026",
    memberCount: 8,
  },
  {
    id: "org-2",
    name: "Global Travel Hub",
    slug: "global-travel",
    industry: "Travel & Tourism",
    website: "https://globaltravel.example.com",
    description:
      "Boutique travel agency utilizing ChatFlow AI for instant booking inquiries and flight updates.",
    createdAt: "Nov 08, 2026",
    memberCount: 4,
  },
  {
    id: "org-3",
    name: "HealthPulse Network",
    slug: "healthpulse-network",
    industry: "Healthcare",
    website: "https://healthpulse.example.com",
    description:
      "Medical support platform providing patient triage and appointment bookings via automated channels.",
    createdAt: "Nov 11, 2026",
    memberCount: 12,
  },
];

export const initialMockMemberships: OrganizationMembership[] = [
  {
    id: "mem-1",
    userId: "user-1",
    organizationId: "org-1",
    role: "owner",
    joinedAt: "Nov 02, 2026",
  },
  {
    id: "mem-2",
    userId: "user-1",
    organizationId: "org-2",
    role: "admin",
    joinedAt: "Nov 08, 2026",
  },
  {
    id: "mem-3",
    userId: "user-1",
    organizationId: "org-3",
    role: "agent",
    joinedAt: "Nov 11, 2026",
  },
];

/**
 * Helper to build composite user organization views from organizations and memberships
 */
export function buildUserOrganizationViews(
  userId: string,
  organizations: Organization[],
  memberships: OrganizationMembership[]
): UserOrganizationView[] {
  const userMemberships = memberships.filter((m) => m.userId === userId);

  return userMemberships
    .map((membership) => {
      const organization = organizations.find(
        (org) => org.id === membership.organizationId
      );
      if (!organization) return null;
      return { organization, membership };
    })
    .filter((view): view is UserOrganizationView => view !== null);
}
