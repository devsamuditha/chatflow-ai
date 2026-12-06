export type OrganizationRole = "owner" | "admin" | "manager" | "agent";

export type IndustryType =
  | "Travel & Tourism"
  | "Retail & E-commerce"
  | "Education"
  | "Healthcare"
  | "Hospitality"
  | "Software & Technology"
  | "Other";

export interface UserAccount {
  id: string;
  name: string;
  email: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  industry: IndustryType;
  website?: string;
  description?: string;
  createdAt: string;
  memberCount: number;
}

export interface OrganizationMembership {
  id: string;
  userId: string;
  organizationId: string;
  role: OrganizationRole;
  joinedAt: string;
}

export interface OrganizationUpdateData {
  name: string;
  slug: string;
  industry: IndustryType;
  website?: string;
  description?: string;
}

/**
 * Composite view model combining an organization with the current user's membership role
 */
export interface UserOrganizationView {
  organization: Organization;
  membership: OrganizationMembership;
}
