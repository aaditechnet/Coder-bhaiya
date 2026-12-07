export interface CountryDialCode {
  code: string;
  dial: string;
  label: string;
}

export const COUNTRY_DIAL_CODES: CountryDialCode[] = [
  { code: "IN", dial: "+91", label: "India (+91)" },
  { code: "US", dial: "+1", label: "United States / Canada (+1)" },
  { code: "GB", dial: "+44", label: "United Kingdom (+44)" },
  { code: "AU", dial: "+61", label: "Australia (+61)" },
  { code: "SG", dial: "+65", label: "Singapore (+65)" },
  { code: "AE", dial: "+971", label: "UAE (+971)" },
  { code: "DE", dial: "+49", label: "Germany (+49)" },
  { code: "FR", dial: "+33", label: "France (+33)" },
  { code: "JP", dial: "+81", label: "Japan (+81)" },
  { code: "NP", dial: "+977", label: "Nepal (+977)" },
  { code: "BD", dial: "+880", label: "Bangladesh (+880)" },
  { code: "LK", dial: "+94", label: "Sri Lanka (+94)" },
];

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return "Please enter your email address.";
  if (trimmed.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
    return "Please enter a valid email address.";
  }
  return null;
}

export function normalizePhoneNumber(countryDial: string, localNumber: string): string | null {
  const dialDigits = countryDial.replace(/[^\d+]/g, "");
  const cleanDial = dialDigits.startsWith("+") ? dialDigits : `+${dialDigits}`;
  let subscriber = localNumber.replace(/[\s\-().]/g, "");
  if (subscriber.startsWith(cleanDial)) {
    subscriber = subscriber.slice(cleanDial.length);
  } else if (subscriber.startsWith("00")) {
    subscriber = subscriber.slice(2);
  }
  subscriber = subscriber.replace(/^0+/, "");
  if (!/^\d{5,14}$/.test(subscriber)) return null;
  const full = `${cleanDial}${subscriber}`;
  return /^\+[1-9]\d{6,14}$/.test(full) ? full : null;
}

export interface PasswordCheck {
  valid: boolean;
  errors: string[];
  rules: {
    minLength: boolean;
    maxLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
  };
}

export function validatePassword(password: string): PasswordCheck {
  const rules = {
    minLength: password.length >= 8,
    maxLength: password.length <= 72,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
  };
  const errors: string[] = [];
  if (!rules.minLength) errors.push("Use at least 8 characters.");
  if (!rules.maxLength) errors.push("Use at most 72 characters.");
  if (!rules.hasUpper) errors.push("Include at least one uppercase letter.");
  if (!rules.hasLower) errors.push("Include at least one lowercase letter.");
  if (!rules.hasNumber) errors.push("Include at least one number.");
  return { valid: errors.length === 0, errors, rules };
}

export function validateAvatarUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.length > 500) return "Avatar URL must be 500 characters or fewer.";
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") {
      return "Avatar URL must start with https:// or be a site-relative path.";
    }
    return null;
  } catch {
    return "Please enter a valid https:// image URL.";
  }
}

export function sanitizeRedirectPath(raw: unknown, fallback = "/dashboard"): string {
  if (typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }
  return trimmed;
}

export function mapAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : typeof err === "string" ? err : "";
  const lower = raw.toLowerCase();

  if (
    lower.includes("already registered") ||
    lower.includes("already exists") ||
    lower.includes("user already")
  ) {
    return "An account with these details already exists. Try signing in instead.";
  }
  if (lower.includes("invalid login credentials")) {
    return "Incorrect email, phone number, or password.";
  }
  if (lower.includes("email not confirmed")) {
    return "Please confirm your email address from your inbox before signing in.";
  }
  if (
    lower.includes("phone provider") ||
    lower.includes("unsupported phone provider") ||
    lower.includes("sms") ||
    lower.includes("phone_provider_disabled")
  ) {
    return "Phone/SMS OTP is not enabled on the Supabase project yet. Enable an SMS provider in Supabase Authentication settings, or use email sign-in.";
  }
  if (
    lower.includes("otp") ||
    lower.includes("token has expired") ||
    lower.includes("invalid token")
  ) {
    return "The verification code is invalid or expired. Request a new OTP and try again.";
  }
  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "Too many attempts right now. Please wait a minute and try again.";
  }
  if (lower.includes("same password") || lower.includes("different from the old")) {
    return "Please choose a new password that is different from your current password.";
  }
  if (lower.includes("supabase is not configured")) {
    return "Authentication is unavailable until Supabase environment variables are configured.";
  }
  if (raw && raw.length <= 160 && !/key|secret|token|sql|postgres|stack/i.test(raw)) {
    return raw;
  }
  return "We couldn't complete that request. Please try again.";
}
