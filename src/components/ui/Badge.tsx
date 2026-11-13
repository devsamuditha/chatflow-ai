import React from "react";

export type BadgeVariant = "success" | "warning" | "danger" | "neutral";

export type BadgeProps = {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
  dot?: boolean;
};

const variantStyles: Record<BadgeVariant, { container: string; dot: string }> = {
  success: {
    container: "bg-green-50 text-green-700 border-green-200/80",
    dot: "bg-green-600",
  },
  warning: {
    container: "bg-amber-50 text-amber-700 border-amber-200/80",
    dot: "bg-amber-600",
  },
  danger: {
    container: "bg-red-50 text-red-700 border-red-200/80",
    dot: "bg-red-600",
  },
  neutral: {
    container: "bg-gray-100 text-gray-700 border-gray-200/80",
    dot: "bg-gray-500",
  },
};

export default function Badge({
  variant = "neutral",
  children,
  className = "",
  dot = true,
}: BadgeProps) {
  const styles = variantStyles[variant];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${styles.container} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} aria-hidden="true" />}
      {children}
    </span>
  );
}
