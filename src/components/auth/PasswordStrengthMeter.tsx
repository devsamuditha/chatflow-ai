"use client";

import React from "react";
import { getPasswordStrength } from "@/lib/passwordStrength";

interface PasswordStrengthMeterProps {
  password: string;
}

export default function PasswordStrengthMeter({
  password,
}: PasswordStrengthMeterProps) {
  if (!password) {
    return null;
  }

  const strength = getPasswordStrength(password);

  const labelColorClass =
    strength.label === "Weak"
      ? "text-amber-600"
      : strength.label === "Medium"
      ? "text-blue-600"
      : "text-green-700";

  return (
    <div className="mt-2 space-y-1.5" aria-live="polite">
      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-500">Password strength:</span>
        <span className={`font-semibold ${labelColorClass}`}>
          {strength.label}
        </span>
      </div>

      {/* 3-segment visual meter with progressbar accessibility */}
      <div
        role="progressbar"
        aria-valuenow={strength.score}
        aria-valuemin={0}
        aria-valuemax={3}
        aria-label={`Password strength is ${strength.label || "empty"}`}
        className="grid grid-cols-3 gap-1.5 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            strength.score >= 1 ? strength.color : "bg-transparent"
          }`}
        />
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            strength.score >= 2 ? strength.color : "bg-transparent"
          }`}
        />
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            strength.score >= 3 ? strength.color : "bg-transparent"
          }`}
        />
      </div>
    </div>
  );
}
