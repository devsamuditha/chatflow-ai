"use client";

import { useState, useEffect, useRef } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

type DashboardShellProps = {
  children: React.ReactNode;
};

export default function DashboardShell({
  children,
}: DashboardShellProps) {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Close mobile drawer on Escape key press, manage body scroll lock and focus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileNavOpen(false);
        document.getElementById("mobile-menu-button")?.focus();
      }
    };

    if (isMobileNavOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
      // Focus the close button when opened for immediate keyboard access
      const timer = setTimeout(() => {
        closeButtonRef.current?.focus();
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
  }, [isMobileNavOpen]);

  const handleClose = () => {
    setIsMobileNavOpen(false);
    // Return focus to menu trigger button
    document.getElementById("mobile-menu-button")?.focus();
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Desktop Sidebar (hidden on mobile/tablet, visible on lg and up) */}
      <div className="hidden lg:block shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Drawer (visible only on mobile/tablet when isMobileNavOpen is true) */}
      {isMobileNavOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          {/* Backdrop overlay with fade */}
          <div
            className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs transition-opacity"
            onClick={handleClose}
            aria-hidden="true"
          />

          {/* Drawer panel with slide-in from left */}
          <div className="fixed inset-y-0 left-0 w-64 max-w-[80vw] bg-white shadow-xl z-10 flex flex-col">
            <Sidebar
              showCloseButton
              closeButtonRef={closeButtonRef}
              onClose={handleClose}
              onNavClick={handleClose}
            />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        <Header onOpenMobileMenu={() => setIsMobileNavOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
