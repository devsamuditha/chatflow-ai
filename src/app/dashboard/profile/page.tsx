"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import DashboardShell from "@/components/dashboard/DashboardShell";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Badge from "@/components/ui/Badge";
import PasswordStrengthMeter from "@/components/auth/PasswordStrengthMeter";

interface ProfileErrors {
  name?: string;
  email?: string;
}

interface PasswordErrors {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function ProfilePage() {
  // ---------------------------------------------------------------------------
  // 1. Profile Information State
  // ---------------------------------------------------------------------------
  const [name, setName] = useState("Samu Kasari");
  const [email, setEmail] = useState("samu@chatflow.ai");
  const [savedName, setSavedName] = useState("Samu Kasari");
  const [savedEmail, setSavedEmail] = useState("samu@chatflow.ai");
  const [profileErrors, setProfileErrors] = useState<ProfileErrors>({});
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState<string | null>(null);

  // ---------------------------------------------------------------------------
  // 2. Change Password State
  // ---------------------------------------------------------------------------
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<PasswordErrors>({});
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordSuccessMsg, setPasswordSuccessMsg] = useState<string | null>(null);

  // ---------------------------------------------------------------------------
  // 3. Notification Preferences State
  // ---------------------------------------------------------------------------
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [productUpdates, setProductUpdates] = useState(true);
  const [securityAlerts, setSecurityAlerts] = useState(true);
  const [isSavingNotifications, setIsSavingNotifications] = useState(false);
  const [notificationsSuccessMsg, setNotificationsSuccessMsg] = useState<string | null>(null);

  // ---------------------------------------------------------------------------
  // 4. Logout Confirmation State
  // ---------------------------------------------------------------------------
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [loggedOutNotice, setLoggedOutNotice] = useState(false);
  const logoutCancelBtnRef = useRef<HTMLButtonElement>(null);

  // Focus and keyboard accessibility for Logout dialog
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isLogoutDialogOpen) {
        setIsLogoutDialogOpen(false);
      }
    };

    if (isLogoutDialogOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
      const timer = setTimeout(() => {
        logoutCancelBtnRef.current?.focus();
      }, 50);
      return () => {
        clearTimeout(timer);
        window.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "unset";
      };
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isLogoutDialogOpen]);

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------
  const isValidEmail = (val: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(val);
  };

  const handleProfileSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSavingProfile) return;

    const errors: ProfileErrors = {};
    if (!name.trim()) {
      errors.name = "Full name is required.";
    } else if (name.trim().length < 2) {
      errors.name = "Full name must be at least 2 characters.";
    }

    if (!email.trim()) {
      errors.email = "Email address is required.";
    } else if (!isValidEmail(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    setProfileErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSavingProfile(true);
    setProfileSuccessMsg(null);

    // Simulate profile update
    setTimeout(() => {
      setIsSavingProfile(false);
      setSavedName(name.trim());
      setSavedEmail(email.trim());
      setProfileSuccessMsg("Profile information updated successfully (Demo).");
    }, 800);
  };

  const handlePasswordSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSavingPassword) return;

    const errors: PasswordErrors = {};
    if (!currentPassword) {
      errors.currentPassword = "Current password is required.";
    }

    if (!newPassword) {
      errors.newPassword = "New password is required.";
    } else if (newPassword.length < 8) {
      errors.newPassword = "New password must be at least 8 characters.";
    }

    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your new password.";
    } else if (confirmPassword !== newPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }

    setPasswordErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSavingPassword(true);
    setPasswordSuccessMsg(null);

    // Simulate password update
    setTimeout(() => {
      setIsSavingPassword(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccessMsg(
        "Password changed successfully (Demo). In production, this would securely rehash credentials."
      );
    }, 1000);
  };

  const handleNotificationsSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSavingNotifications) return;

    setIsSavingNotifications(true);
    setNotificationsSuccessMsg(null);

    setTimeout(() => {
      setIsSavingNotifications(false);
      setNotificationsSuccessMsg("Notification preferences saved (Demo).");
    }, 600);
  };

  const handleConfirmLogout = () => {
    setIsLoggingOut(true);
    setTimeout(() => {
      setIsLoggingOut(false);
      setIsLogoutDialogOpen(false);
      setLoggedOutNotice(true);
    }, 900);
  };

  return (
    <DashboardShell>
      <div className="max-w-4xl mx-auto space-y-8 pb-12">
        {/* Page Title Header */}
        <div className="border-b border-gray-200 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                Profile & Account Settings
              </h1>
              <p className="mt-1.5 text-sm text-gray-500">
                Manage your personal profile, credentials, and notification settings.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="success">Workspace Admin (Demo)</Badge>
              <Badge variant="neutral">Nov 2026</Badge>
            </div>
          </div>
        </div>

        {/* Simulated Logout Banner */}
        {loggedOutNotice && (
          <div
            role="status"
            className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
          >
            <div>
              <p className="font-semibold">Simulated Logout Completed</p>
              <p className="text-xs text-amber-800 mt-0.5">
                In production, your session cookies and tokens would be invalidated.
              </p>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-lg bg-green-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-green-800 transition-colors shrink-0"
            >
              Go to Sign In &rarr;
            </Link>
          </div>
        )}

        {/* ================================================================= */}
        {/* SECTION 1: Profile Information */}
        {/* ================================================================= */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-6 mb-6">
            <div className="flex items-center gap-4">
              {/* Initials Avatar */}
              <div
                aria-label={`Avatar for ${savedName}`}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-green-700 text-white font-bold text-xl shadow-xs ring-4 ring-green-50 shrink-0"
              >
                {getInitials(savedName)}
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {savedName}
                </h2>
                <p className="text-sm text-gray-500">{savedEmail}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center text-xs text-gray-500">
                    Role: <strong className="ml-1 text-gray-700">Administrator (Demo)</strong>
                  </span>
                  <span className="text-gray-300">•</span>
                  <span className="inline-flex items-center text-xs text-gray-500">
                    Joined: <span className="ml-1 text-gray-700">Nov 12, 2026</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="hidden sm:block text-right">
              <span className="text-xs font-medium text-gray-400 block">Workspace ID</span>
              <span className="font-mono text-xs text-gray-600">cf_ws_demo_8492</span>
            </div>
          </div>

          {/* Profile Success Message */}
          {profileSuccessMsg && (
            <div
              role="alert"
              className="mb-6 rounded-lg bg-green-50 border border-green-200 p-3.5 text-xs text-green-800 flex items-center justify-between"
            >
              <span>{profileSuccessMsg}</span>
              <button
                type="button"
                onClick={() => setProfileSuccessMsg(null)}
                className="text-green-700 hover:text-green-900 font-semibold text-xs ml-2"
              >
                &times;
              </button>
            </div>
          )}

          {/* Profile Edit Form */}
          <form onSubmit={handleProfileSubmit} noValidate className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Input
                id="profile-name"
                name="name"
                type="text"
                label="Full name"
                placeholder="Your full name"
                required
                value={name}
                disabled={isSavingProfile}
                error={profileErrors.name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (profileErrors.name) {
                    setProfileErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
              />

              <Input
                id="profile-email"
                name="email"
                type="email"
                label="Email address"
                placeholder="name@company.com"
                required
                value={email}
                disabled={isSavingProfile}
                error={profileErrors.email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (profileErrors.email) {
                    setProfileErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSavingProfile}
              >
                Save profile
              </Button>
            </div>
          </form>
        </div>

        {/* ================================================================= */}
        {/* SECTION 2: Change Password */}
        {/* ================================================================= */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-xs">
          <div className="border-b border-gray-100 pb-4 mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Security & Password
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Ensure your account stays secure with a strong and unique password.
            </p>
          </div>

          {/* Demonstration Notice */}
          <div className="mb-6 rounded-lg bg-green-50 border border-green-200/60 p-3.5 text-xs text-green-900 leading-relaxed">
            <p className="font-semibold text-green-950">Frontend Demonstration Notice:</p>
            <p className="mt-0.5 text-green-800">
              This is a demonstration form. In production, password updates are processed through Supabase Auth or a cryptographically salted hashing service.
            </p>
          </div>

          {/* Password Success Message */}
          {passwordSuccessMsg && (
            <div
              role="alert"
              className="mb-6 rounded-lg bg-green-50 border border-green-200 p-3.5 text-xs text-green-800 flex items-center justify-between"
            >
              <span>{passwordSuccessMsg}</span>
              <button
                type="button"
                onClick={() => setPasswordSuccessMsg(null)}
                className="text-green-700 hover:text-green-900 font-semibold text-xs ml-2"
              >
                &times;
              </button>
            </div>
          )}

          {/* Change Password Form */}
          <form onSubmit={handlePasswordSubmit} noValidate className="space-y-4">
            {/* Current Password */}
            <Input
              id="current-password"
              name="currentPassword"
              type={showCurrentPassword ? "text" : "password"}
              label="Current password"
              placeholder="••••••••"
              autoComplete="current-password"
              required
              value={currentPassword}
              disabled={isSavingPassword}
              error={passwordErrors.currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                if (passwordErrors.currentPassword) {
                  setPasswordErrors((prev) => ({
                    ...prev,
                    currentPassword: undefined,
                  }));
                }
              }}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                  aria-label={
                    showCurrentPassword
                      ? "Hide current password"
                      : "Show current password"
                  }
                  className="p-1 rounded-md text-gray-400 hover:text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:text-green-700 transition-all"
                >
                  {showCurrentPassword ? (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              }
            />

            {/* New Password */}
            <div>
              <Input
                id="new-password"
                name="newPassword"
                type={showNewPassword ? "text" : "password"}
                label="New password"
                placeholder="••••••••"
                autoComplete="new-password"
                required
                value={newPassword}
                disabled={isSavingPassword}
                error={passwordErrors.newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (passwordErrors.newPassword || passwordErrors.confirmPassword) {
                    setPasswordErrors((prev) => ({
                      ...prev,
                      newPassword: undefined,
                      confirmPassword: undefined,
                    }));
                  }
                }}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={
                      showNewPassword ? "Hide new password" : "Show new password"
                    }
                    className="p-1 rounded-md text-gray-400 hover:text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:text-green-700 transition-all"
                  >
                    {showNewPassword ? (
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                      </svg>
                    ) : (
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    )}
                  </button>
                }
              />
              <PasswordStrengthMeter password={newPassword} />
            </div>

            {/* Confirm New Password */}
            <Input
              id="confirm-new-password"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              label="Confirm new password"
              placeholder="••••••••"
              autoComplete="new-password"
              required
              value={confirmPassword}
              disabled={isSavingPassword}
              error={passwordErrors.confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (passwordErrors.confirmPassword) {
                  setPasswordErrors((prev) => ({
                    ...prev,
                    confirmPassword: undefined,
                  }));
                }
              }}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="p-1 rounded-md text-gray-400 hover:text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:text-green-700 transition-all"
                >
                  {showConfirmPassword ? (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              }
            />

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSavingPassword}
              >
                Update password
              </Button>
            </div>
          </form>
        </div>

        {/* ================================================================= */}
        {/* SECTION 3: Notification Preferences */}
        {/* ================================================================= */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-xs">
          <div className="border-b border-gray-100 pb-4 mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Notification Preferences
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Customize how and when you receive workspace communications and customer alerts.
            </p>
          </div>

          {/* Notifications Success Message */}
          {notificationsSuccessMsg && (
            <div
              role="alert"
              className="mb-6 rounded-lg bg-green-50 border border-green-200 p-3.5 text-xs text-green-800 flex items-center justify-between"
            >
              <span>{notificationsSuccessMsg}</span>
              <button
                type="button"
                onClick={() => setNotificationsSuccessMsg(null)}
                className="text-green-700 hover:text-green-900 font-semibold text-xs ml-2"
              >
                &times;
              </button>
            </div>
          )}

          <form onSubmit={handleNotificationsSubmit} className="space-y-6">
            <div className="space-y-5">
              {/* Option 1: Email Notifications */}
              <label
                htmlFor="toggle-email-notifications"
                className="flex items-start justify-between gap-4 cursor-pointer p-3.5 rounded-xl border border-gray-100 hover:bg-gray-50/70 transition-colors"
              >
                <div className="space-y-0.5">
                  <span className="text-sm font-medium text-gray-900 block">
                    Email Notifications
                  </span>
                  <span className="text-xs text-gray-500 block leading-relaxed">
                    Receive email digests of unread customer messages and conversation assignments.
                  </span>
                </div>
                <input
                  id="toggle-email-notifications"
                  name="emailNotifications"
                  type="checkbox"
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                  className="h-5 w-5 rounded border-gray-300 text-green-700 focus:ring-green-600 cursor-pointer accent-green-700 mt-0.5 shrink-0"
                />
              </label>

              {/* Option 2: Product Updates */}
              <label
                htmlFor="toggle-product-updates"
                className="flex items-start justify-between gap-4 cursor-pointer p-3.5 rounded-xl border border-gray-100 hover:bg-gray-50/70 transition-colors"
              >
                <div className="space-y-0.5">
                  <span className="text-sm font-medium text-gray-900 block">
                    Product & Feature Updates
                  </span>
                  <span className="text-xs text-gray-500 block leading-relaxed">
                    Stay informed about new ChatFlow AI integrations, LLM features, and platform updates.
                  </span>
                </div>
                <input
                  id="toggle-product-updates"
                  name="productUpdates"
                  type="checkbox"
                  checked={productUpdates}
                  onChange={(e) => setProductUpdates(e.target.checked)}
                  className="h-5 w-5 rounded border-gray-300 text-green-700 focus:ring-green-600 cursor-pointer accent-green-700 mt-0.5 shrink-0"
                />
              </label>

              {/* Option 3: Security Alerts */}
              <label
                htmlFor="toggle-security-alerts"
                className="flex items-start justify-between gap-4 cursor-pointer p-3.5 rounded-xl border border-gray-100 hover:bg-gray-50/70 transition-colors"
              >
                <div className="space-y-0.5">
                  <span className="text-sm font-medium text-gray-900 block">
                    Security & Session Alerts
                  </span>
                  <span className="text-xs text-gray-500 block leading-relaxed">
                    Get immediate security notifications for new logins, password changes, or team access updates.
                  </span>
                </div>
                <input
                  id="toggle-security-alerts"
                  name="securityAlerts"
                  type="checkbox"
                  checked={securityAlerts}
                  onChange={(e) => setSecurityAlerts(e.target.checked)}
                  className="h-5 w-5 rounded border-gray-300 text-green-700 focus:ring-green-600 cursor-pointer accent-green-700 mt-0.5 shrink-0"
                />
              </label>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSavingNotifications}
              >
                Save preferences
              </Button>
            </div>
          </form>
        </div>

        {/* ================================================================= */}
        {/* SECTION 4: Danger Zone / Session & Logout */}
        {/* ================================================================= */}
        <div className="bg-white rounded-2xl border border-red-200/70 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Session & Sign Out
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Sign out of your active workspace session on this browser.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsLogoutDialogOpen(true)}
              className="inline-flex items-center justify-center rounded-lg border border-red-300 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 transition-colors shrink-0"
            >
              Sign out of account
            </button>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* Accessible Logout Confirmation Dialog Modal */}
      {/* =================================================================== */}
      {isLogoutDialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-dialog-title"
          aria-describedby="logout-dialog-desc"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs transition-opacity"
            onClick={() => setIsLogoutDialogOpen(false)}
            aria-hidden="true"
          />

          {/* Modal Panel */}
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-gray-200 z-10 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600 shrink-0">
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
                    d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75"
                  />
                </svg>
              </div>
              <h3 id="logout-dialog-title" className="text-lg font-semibold text-gray-900">
                Sign Out of ChatFlow AI
              </h3>
            </div>

            <p id="logout-dialog-desc" className="text-sm text-gray-600 leading-relaxed">
              Are you sure you want to sign out? This is a frontend demonstration. In production, this will invalidate your authentication session and revoke refresh tokens.
            </p>

            <div className="rounded-lg bg-gray-50 border border-gray-200 p-3 text-xs text-gray-600">
              <span className="font-semibold text-gray-800">Note: </span>
              No real credentials or database records will be altered.
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <Button
                ref={logoutCancelBtnRef}
                type="button"
                variant="outline"
                size="md"
                onClick={() => setIsLogoutDialogOpen(false)}
                disabled={isLoggingOut}
              >
                Cancel
              </Button>

              <button
                type="button"
                onClick={handleConfirmLogout}
                disabled={isLoggingOut}
                className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 disabled:opacity-50 transition-colors"
              >
                {isLoggingOut ? (
                  <>
                    <svg
                      className="mr-2 h-4 w-4 animate-spin text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8H4z"
                      />
                    </svg>
                    Signing out...
                  </>
                ) : (
                  "Confirm Sign Out"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
