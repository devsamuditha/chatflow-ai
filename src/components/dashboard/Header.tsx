export type HeaderProps = {
  onOpenMobileMenu?: () => void;
};

export default function Header({ onOpenMobileMenu }: HeaderProps) {
  return (
    <header className="flex items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6 lg:px-8 py-4">
      {/* Left Section: Mobile Menu Trigger + Page Title */}
      <div className="flex items-center gap-3">
        {onOpenMobileMenu && (
          <button
            id="mobile-menu-button"
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex items-center justify-center rounded-lg p-2 text-gray-600 hover:bg-gray-100 hover:text-gray-900 lg:hidden focus:outline-none focus:ring-2 focus:ring-green-600 transition-colors"
          >
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
              />
            </svg>
          </button>
        )}

        <div>
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
            Dashboard
          </h2>
          <p className="text-xs sm:text-sm text-gray-500">
            Welcome back to ChatFlow AI
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3 sm:gap-6">
        {/* Search - hidden on small mobile, visible on sm and up */}
        <div className="hidden sm:block">
          <input
            type="text"
            placeholder="Search..."
            className="w-44 md:w-64 rounded-lg border border-gray-200 px-4 py-2 text-sm outline-none focus:border-green-600 transition-colors"
          />
        </div>

        {/* Notifications */}
        <button
          type="button"
          className="rounded-lg p-1.5 text-gray-600 hover:text-green-700 hover:bg-gray-50 transition-colors"
          aria-label="Notifications"
        >
          🔔
        </button>

        {/* User Profile */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-green-100 font-semibold text-green-700 text-sm">
            S
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-medium text-gray-800">
              Samu
            </p>
            <p className="text-xs text-gray-500">
              Administrator
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
