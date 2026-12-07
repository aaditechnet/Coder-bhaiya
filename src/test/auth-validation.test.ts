import { describe, expect, it } from "vitest";
import {
  COUNTRY_DIAL_CODES,
  mapAuthError,
  normalizePhoneNumber,
  sanitizeRedirectPath,
  validateAvatarUrl,
  validateEmail,
  validatePassword,
} from "@/lib/auth-validation";

import { isLovableHosted, MENTOR_FALLBACK_IMAGE } from "@/hooks/use-mentor-asset";

describe("Authentication and security validation helpers", () => {
  it("validates email addresses strictly", () => {
    expect(validateEmail("")).not.toBeNull();
    expect(validateEmail("not-an-email")).not.toBeNull();
    expect(validateEmail("student@example.com")).toBeNull();
  });

  it("normalizes international phone numbers to E.164 format", () => {
    expect(COUNTRY_DIAL_CODES.some((c) => c.dial === "+91")).toBe(true);
    expect(normalizePhoneNumber("+91", "98765 43210")).toBe("+919876543210");
    expect(normalizePhoneNumber("+91", "09876543210")).toBe("+919876543210");
    expect(normalizePhoneNumber("+1", "(415) 555-2671")).toBe("+14155552671");
    expect(normalizePhoneNumber("+44", "123")).toBeNull();
    expect(normalizePhoneNumber("+91", "abc")).toBeNull();
  });

  it("enforces strong password complexity rules", () => {
    expect(validatePassword("short").valid).toBe(false);
    expect(validatePassword("alllowercase1").valid).toBe(false);
    expect(validatePassword("ALLUPPERCASE1").valid).toBe(false);
    expect(validatePassword("NoNumbersHere").valid).toBe(false);
    expect(validatePassword("CoderBhaiya1").valid).toBe(true);
  });

  it("blocks unsafe avatar URLs and allows safe https or site-relative URLs", () => {
    expect(validateAvatarUrl("")).toBeNull();
    expect(validateAvatarUrl("/app-icon.svg")).toBeNull();
    expect(validateAvatarUrl("https://cdn.example.com/avatar.png")).toBeNull();
    expect(validateAvatarUrl("javascript:alert(1)")).not.toBeNull();
    expect(validateAvatarUrl("data:text/html,<script>alert(1)</script>")).not.toBeNull();
    expect(validateAvatarUrl("http://insecure.example.com/a.png")).not.toBeNull();
    expect(validateAvatarUrl("//evil.example.com/a.png")).not.toBeNull();
  });

  it("prevents open redirects via sanitizeRedirectPath", () => {
    expect(sanitizeRedirectPath("/dashboard")).toBe("/dashboard");
    expect(sanitizeRedirectPath("/profile")).toBe("/profile");
    expect(sanitizeRedirectPath("https://evil.example")).toBe("/dashboard");
    expect(sanitizeRedirectPath("//evil.example")).toBe("/dashboard");
    expect(sanitizeRedirectPath("javascript:alert(1)")).toBe("/dashboard");
  });

  it("maps provider and duplicate registration errors safely", () => {
    expect(mapAuthError(new Error("User already registered"))).toContain("already exists");
    expect(mapAuthError(new Error("Phone provider is disabled"))).toContain("SMS provider");
    expect(mapAuthError(new Error("SELECT * FROM users secret_key=123"))).toBe(
      "We couldn't complete that request. Please try again.",
    );
  });

  it("identifies Lovable-hosted domains vs standalone hosts cleanly", () => {
    expect(MENTOR_FALLBACK_IMAGE).toBe("/mentor-bhaiya.jpg");
    expect(isLovableHosted("coderbhaiya.lovable.app")).toBe(true);
    expect(isLovableHosted("preview-123.lovableproject.com")).toBe(true);
    expect(isLovableHosted("127.0.0.1")).toBe(false);
    expect(isLovableHosted("ais-dev-demo.asia-east1.run.app")).toBe(false);
    expect(isLovableHosted(undefined)).toBe(false);
  });
});
