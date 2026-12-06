export type PasswordStrength = "Weak" | "Medium" | "Strong";

export interface StrengthResult {
  score: number; // 0 (empty), 1 (Weak), 2 (Medium), 3 (Strong)
  label: PasswordStrength | "";
  color: string;
}

/**
 * Calculates password strength based on length, case variation, numbers, and symbols.
 */
export function getPasswordStrength(pwd: string): StrengthResult {
  if (!pwd) {
    return { score: 0, label: "", color: "bg-gray-200" };
  }

  let criteria = 0;
  if (pwd.length >= 8) criteria += 1;
  if (pwd.length >= 12) criteria += 1;
  if (/[A-Z]/.test(pwd)) criteria += 1;
  if (/[0-9]/.test(pwd)) criteria += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) criteria += 1;

  if (criteria <= 2) {
    return { score: 1, label: "Weak", color: "bg-amber-500" };
  }
  if (criteria <= 4) {
    return { score: 2, label: "Medium", color: "bg-blue-500" };
  }
  return { score: 3, label: "Strong", color: "bg-green-600" };
}
