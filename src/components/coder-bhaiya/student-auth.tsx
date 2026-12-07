import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { CheckCircle2, Circle, KeyRound, Mail, Phone, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { getSupabaseClient } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useStudent } from "@/context/student-state";
import {
  COUNTRY_DIAL_CODES,
  mapAuthError,
  normalizePhoneNumber,
  sanitizeRedirectPath,
  validateEmail,
  validatePassword,
} from "@/lib/auth-validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Mentor } from "./mentor";
import { isLovableHosted } from "@/hooks/use-mentor-asset";
import "@lovable.dev/cloud-auth-js/styles.css";

export function StudentAuth({
  reset = false,
  initialMode = "signin",
  redirectTo = "/dashboard",
}: {
  reset?: boolean;
  initialMode?: "signin" | "signup" | "forgot";
  redirectTo?: string;
}) {
  const { user, loading, configured, isRecovery, signOut } = useStudent();
  const navigate = useNavigate();
  const safeRedirect = sanitizeRedirectPath(redirectTo, "/dashboard");

  const [channel, setChannel] = useState<"email" | "phone">("email");
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">(initialMode);
  const [phoneAuthMethod, setPhoneAuthMethod] = useState<"otp" | "password">("otp");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [countryDial, setCountryDial] = useState("+91");
  const [phoneInput, setPhoneInput] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSentTo, setOtpSentTo] = useState<string | null>(null);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [hashRecovery, setHashRecovery] = useState(false);
  const [codeChecked, setCodeChecked] = useState(false);
  const [lovableHosted, setLovableHosted] = useState(false);

  useEffect(() => {
    setLovableHosted(isLovableHosted(window.location.hostname));
  }, []);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (!reset) return;
    if (window.location.hash.includes("type=recovery")) {
      setHashRecovery(true);
    }
    const client = getSupabaseClient();
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    if (client && code && !codeChecked) {
      setCodeChecked(true);
      void client.auth.exchangeCodeForSession(code).then(({ error: exchangeErr }) => {
        if (exchangeErr) {
          setError(mapAuthError(exchangeErr));
        } else {
          setHashRecovery(true);
        }
      });
    }
  }, [reset, codeChecked]);

  const passwordCheck = validatePassword(password);
  const showPasswordRules = reset || mode === "signup";
  const canSubmitReset = Boolean(user) && (isRecovery || hashRecovery);

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    const client = getSupabaseClient();
    if (!client) {
      setError("Authentication requires Supabase configuration.");
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");

    try {
      if (reset) {
        if (!canSubmitReset) {
          throw new Error("Open the password reset link from your email first.");
        }
        if (!passwordCheck.valid) {
          throw new Error(passwordCheck.errors[0] ?? "Please choose a stronger password.");
        }
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match.");
        }
        const { error: updateErr } = await client.auth.updateUser({ password });
        if (updateErr) throw updateErr;
        setPassword("");
        setConfirmPassword("");
        setNotice("Password updated successfully. You can continue learning.");
        toast.success("Password updated successfully.");
        return;
      }

      const emailErr = validateEmail(email);
      if (emailErr) throw new Error(emailErr);

      if (mode === "forgot") {
        const { error: resetErr } = await client.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (resetErr) throw resetErr;
        setNotice("If an account exists for this email, a password reset link has been sent.");
        toast.success("Reset link request sent. Check your inbox.");
        return;
      }

      if (mode === "signup") {
        const cleanName = fullName.trim();
        if (cleanName.length < 2)
          throw new Error("Please enter your full name (at least 2 characters).");
        if (!passwordCheck.valid) {
          throw new Error(passwordCheck.errors[0] ?? "Please choose a stronger password.");
        }
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match.");
        }

        const { data, error: signUpErr } = await client.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth`,
            data: {
              full_name: cleanName.slice(0, 120),
              display_name: cleanName.slice(0, 80),
            },
          },
        });
        if (signUpErr) throw signUpErr;

        // Supabase returns empty identities when email confirmation is enabled and email already exists
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          throw new Error("An account with this email already exists. Try signing in instead.");
        }

        if (data.session) {
          toast.success("Welcome to Coder Bhaiya!");
          await navigate({ to: safeRedirect });
        } else {
          setNotice("Account created! Check your inbox to confirm your email before signing in.");
          toast.success("Account created! Check your inbox to confirm.");
        }
        return;
      }

      if (!password) throw new Error("Please enter your password.");
      const { error: signInErr } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInErr) throw signInErr;
      toast.success("Signed in successfully.");
      await navigate({ to: safeRedirect });
    } catch (err) {
      const msg = mapAuthError(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  async function handlePhoneSubmit(e: React.FormEvent) {
    e.preventDefault();
    const client = getSupabaseClient();
    if (!client) {
      setError("Authentication requires Supabase configuration.");
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const normalized = normalizePhoneNumber(countryDial, phoneInput);
      if (!normalized) {
        throw new Error("Enter a valid mobile number (7 to 15 digits with country code).");
      }

      if (phoneAuthMethod === "otp") {
        if (!otpSentTo) {
          const cleanName = fullName.trim();
          if (mode === "signup" && cleanName.length < 2) {
            throw new Error("Please enter your full name (at least 2 characters).");
          }
          const { error: otpErr } = await client.auth.signInWithOtp({
            phone: normalized,
            options: {
              shouldCreateUser: mode === "signup",
              ...(mode === "signup" && cleanName
                ? {
                    data: {
                      full_name: cleanName.slice(0, 120),
                      display_name: cleanName.slice(0, 80),
                    },
                  }
                : {}),
            },
          });
          if (otpErr) throw otpErr;
          setOtpSentTo(normalized);
          setNotice(`OTP sent to ${normalized}. Enter the 6-digit code below.`);
          toast.success(`OTP sent to ${normalized}.`);
          return;
        }

        const cleanToken = otpCode.trim();
        if (!/^\d{4,8}$/.test(cleanToken)) {
          throw new Error("Enter the numeric verification code sent to your mobile number.");
        }
        const { error: verifyErr } = await client.auth.verifyOtp({
          phone: otpSentTo,
          token: cleanToken,
          type: "sms",
        });
        if (verifyErr) throw verifyErr;
        toast.success("Phone verified. Welcome!");
        await navigate({ to: safeRedirect });
        return;
      }

      if (mode === "signup") {
        const cleanName = fullName.trim();
        if (cleanName.length < 2)
          throw new Error("Please enter your full name (at least 2 characters).");
        if (!passwordCheck.valid) {
          throw new Error(passwordCheck.errors[0] ?? "Please choose a stronger password.");
        }
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match.");
        }
        const { data, error: signUpErr } = await client.auth.signUp({
          phone: normalized,
          password,
          options: {
            data: {
              full_name: cleanName.slice(0, 120),
              display_name: cleanName.slice(0, 80),
            },
          },
        });
        if (signUpErr) throw signUpErr;
        if (data.session) {
          toast.success("Account created!");
          await navigate({ to: safeRedirect });
        } else {
          setOtpSentTo(normalized);
          setPhoneAuthMethod("otp");
          setNotice(`Verification code sent to ${normalized}. Enter it to finish registration.`);
          toast.success(`Verification code sent to ${normalized}.`);
        }
        return;
      }

      if (!password) throw new Error("Please enter your password.");
      const { error: signInErr } = await client.auth.signInWithPassword({
        phone: normalized,
        password,
      });
      if (signInErr) throw signInErr;
      toast.success("Signed in successfully.");
      await navigate({ to: safeRedirect });
    } catch (err) {
      const msg = mapAuthError(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  async function social(provider: "google" | "lovable") {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      if (provider === "google" && !lovableHosted) {
        const client = getSupabaseClient();
        if (!client) throw new Error("Authentication requires Supabase configuration.");
        const { error: oauthErr } = await client.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: `${window.location.origin}/auth?redirect=${encodeURIComponent(safeRedirect)}`,
          },
        });
        if (oauthErr) throw oauthErr;
        return;
      }

      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: `${window.location.origin}/auth`,
      });
      if (result.error) throw result.error;
      if (!result.redirected) await navigate({ to: safeRedirect });
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  if (!configured) {
    return (
      <main className="section-wrap grid max-w-4xl gap-10 md:grid-cols-2">
        <div className="min-w-0">
          <div className="flex items-center gap-3 text-primary">
            <ShieldAlert className="size-6 shrink-0" />
            <h1 className="text-3xl font-extrabold text-foreground">Account setup required</h1>
          </div>
          <p className="mt-4 leading-7 text-muted-foreground">
            Coder Bhaiya uses real Supabase Authentication (no mock login or fake accounts). To
            enable registration, email/mobile login, password reset, and persistent student
            profiles, configure your Supabase project variables:
          </p>
          <ul className="mt-4 space-y-2 rounded-lg border border-border bg-card p-4 font-mono text-xs text-foreground">
            <li>VITE_SUPABASE_URL</li>
            <li>VITE_SUPABASE_PUBLISHABLE_KEY</li>
            <li>SUPABASE_URL (server)</li>
            <li>SUPABASE_PUBLISHABLE_KEY (server)</li>
            <li>Server service-role key (server environment only)</li>
          </ul>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            For mobile OTP login, also enable an SMS provider (such as Twilio or MessageBird) inside
            Supabase Authentication → Providers → Phone.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/cs-roadmap">Explore CS Roadmap</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/coding-lab">Open Coding Lab</Link>
            </Button>
          </div>
        </div>
        <Mentor
          pose="teaching"
          speech="Public learning paths and practice labs stay open anytime. Connect Supabase when you're ready to save real student accounts."
        />
      </main>
    );
  }

  if (user && !reset) {
    return (
      <main className="section-wrap max-w-2xl">
        <div className="rounded-xl border border-border bg-card p-7 shadow-card">
          <p className="eyebrow">Signed in</p>
          <h1 className="mt-3 text-3xl font-extrabold">Welcome back, beta.</h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Signed in as{" "}
            <strong className="text-foreground">{user.email ?? user.phone ?? "Student"}</strong>.
            Your session stays active across reloads.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/dashboard">Go to Dashboard</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/profile">Manage Profile</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link to="/cs-roadmap">Continue Roadmap</Link>
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                await signOut();
                toast.success("Signed out safely.");
                await navigate({ to: "/auth", replace: true });
              }}
            >
              Sign out
            </Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="section-wrap grid max-w-4xl gap-10 md:grid-cols-2">
      <div className="min-w-0">
        <h1 className="text-3xl font-extrabold">
          {reset
            ? "Reset your password"
            : mode === "signup"
              ? "Join Coder Bhaiya"
              : mode === "forgot"
                ? "Forgot your password?"
                : "Welcome back, beta"}
        </h1>
        <p className="mt-3 text-muted-foreground">
          {reset
            ? "Choose a strong new password for your student account."
            : "A little practice today. A stronger foundation tomorrow."}
        </p>

        {!reset && mode !== "forgot" && (
          <Tabs
            value={channel}
            onValueChange={(val) => {
              setChannel(val as "email" | "phone");
              setError("");
              setNotice("");
              setOtpSentTo(null);
            }}
            className="mt-6"
          >
            <TabsList className="grid h-11 w-full grid-cols-2">
              <TabsTrigger value="email" className="gap-2">
                <Mail className="size-4" /> Email
              </TabsTrigger>
              <TabsTrigger value="phone" className="gap-2">
                <Phone className="size-4" /> Mobile Number
              </TabsTrigger>
            </TabsList>
          </Tabs>
        )}

        {(channel === "email" || reset || mode === "forgot") && (
          <form onSubmit={handleEmailSubmit} className="mt-6 space-y-5" noValidate>
            {mode === "signup" && !reset && (
              <div>
                <Label htmlFor="student-name">Full name</Label>
                <Input
                  id="student-name"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  maxLength={120}
                  className="mt-2 h-11"
                  placeholder="e.g. Aarav Sharma"
                  required
                />
              </div>
            )}

            {!reset && (
              <div>
                <Label htmlFor="student-email">Email address</Label>
                <Input
                  id="student-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-2 h-11"
                  placeholder="you@example.com"
                  required
                />
              </div>
            )}

            {(mode !== "forgot" || reset) && (
              <div>
                <Label htmlFor="student-password">{reset ? "New password" : "Password"}</Label>
                <Input
                  id="student-password"
                  type="password"
                  autoComplete={reset || mode === "signup" ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  maxLength={72}
                  className="mt-2 h-11"
                  required
                />
              </div>
            )}

            {(mode === "signup" || reset) && (
              <div>
                <Label htmlFor="student-confirm-password">Confirm password</Label>
                <Input
                  id="student-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={8}
                  maxLength={72}
                  className="mt-2 h-11"
                  required
                />
              </div>
            )}

            {showPasswordRules && password.length > 0 && (
              <ul className="space-y-1.5 rounded-lg border border-border bg-muted/40 p-3 text-xs">
                {[
                  { ok: passwordCheck.rules.minLength, label: "At least 8 characters" },
                  { ok: passwordCheck.rules.hasUpper, label: "One uppercase letter (A-Z)" },
                  { ok: passwordCheck.rules.hasLower, label: "One lowercase letter (a-z)" },
                  { ok: passwordCheck.rules.hasNumber, label: "One number (0-9)" },
                ].map((item) => (
                  <li
                    key={item.label}
                    className={`flex items-center gap-2 ${
                      item.ok ? "text-success" : "text-muted-foreground"
                    }`}
                  >
                    {item.ok ? (
                      <CheckCircle2 className="size-3.5" />
                    ) : (
                      <Circle className="size-3.5" />
                    )}
                    <span>{item.label}</span>
                  </li>
                ))}
              </ul>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm font-medium text-destructive"
              >
                {error}
              </p>
            )}
            {notice && (
              <p
                role="status"
                className="rounded-lg border border-success-border bg-success-surface px-3.5 py-2.5 text-sm font-medium text-success"
              >
                {notice}
              </p>
            )}

            <Button type="submit" disabled={busy || loading} className="h-11 w-full">
              {busy
                ? "Please wait…"
                : reset
                  ? "Update password"
                  : mode === "signup"
                    ? "Create account"
                    : mode === "forgot"
                      ? "Send reset link"
                      : "Sign in"}
            </Button>
          </form>
        )}

        {channel === "phone" && !reset && mode !== "forgot" && (
          <form onSubmit={handlePhoneSubmit} className="mt-6 space-y-5" noValidate>
            {mode === "signup" && !otpSentTo && (
              <div>
                <Label htmlFor="phone-full-name">Full name</Label>
                <Input
                  id="phone-full-name"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  maxLength={120}
                  className="mt-2 h-11"
                  placeholder="e.g. Priya Verma"
                  required
                />
              </div>
            )}

            <div>
              <Label htmlFor="student-phone">Mobile number</Label>
              <div className="mt-2 grid grid-cols-[minmax(115px,auto)_minmax(0,1fr)] gap-2">
                <Select
                  value={countryDial}
                  onValueChange={setCountryDial}
                  disabled={Boolean(otpSentTo)}
                >
                  <SelectTrigger className="h-11" aria-label="Country dial code">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COUNTRY_DIAL_CODES.map((c) => (
                      <SelectItem key={c.code} value={c.dial}>
                        {c.code} ({c.dial})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  id="student-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  disabled={Boolean(otpSentTo)}
                  className="h-11"
                  placeholder="9876543210"
                  required
                />
              </div>
            </div>

            {!otpSentTo && (
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={phoneAuthMethod === "otp" ? "secondary" : "ghost"}
                  onClick={() => {
                    setPhoneAuthMethod("otp");
                    setError("");
                  }}
                >
                  SMS OTP
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={phoneAuthMethod === "password" ? "secondary" : "ghost"}
                  onClick={() => {
                    setPhoneAuthMethod("password");
                    setError("");
                  }}
                >
                  <KeyRound className="size-3.5" /> Phone & Password
                </Button>
              </div>
            )}

            {phoneAuthMethod === "otp" && otpSentTo && (
              <div>
                <Label htmlFor="phone-otp">Verification code (OTP)</Label>
                <Input
                  id="phone-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  maxLength={8}
                  className="mt-2 h-11 font-mono tracking-widest"
                  placeholder="123456"
                  required
                />
                <div className="mt-2 flex flex-wrap gap-3">
                  <Button
                    type="button"
                    variant="link"
                    className="h-auto px-0 text-xs"
                    disabled={busy}
                    onClick={() => {
                      setOtpSentTo(null);
                      setOtpCode("");
                      setNotice("");
                    }}
                  >
                    Change mobile number
                  </Button>
                </div>
              </div>
            )}

            {phoneAuthMethod === "password" && (
              <>
                <div>
                  <Label htmlFor="phone-password">Password</Label>
                  <Input
                    id="phone-password"
                    type="password"
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    maxLength={72}
                    className="mt-2 h-11"
                    required
                  />
                </div>
                {mode === "signup" && (
                  <div>
                    <Label htmlFor="phone-confirm-password">Confirm password</Label>
                    <Input
                      id="phone-confirm-password"
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      minLength={8}
                      maxLength={72}
                      className="mt-2 h-11"
                      required
                    />
                  </div>
                )}
              </>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm font-medium text-destructive"
              >
                {error}
              </p>
            )}
            {notice && (
              <p
                role="status"
                className="rounded-lg border border-success-border bg-success-surface px-3.5 py-2.5 text-sm font-medium text-success"
              >
                {notice}
              </p>
            )}

            <Button type="submit" disabled={busy || loading} className="h-11 w-full">
              {busy
                ? "Please wait…"
                : phoneAuthMethod === "otp"
                  ? otpSentTo
                    ? "Verify OTP"
                    : "Send OTP"
                  : mode === "signup"
                    ? "Create account"
                    : "Sign in"}
            </Button>
          </form>
        )}

        {!reset && (
          <div className="mt-5 space-y-3">
            {mode !== "forgot" && (
              <>
                <Button
                  variant="outline"
                  className="h-11 w-full"
                  disabled={busy}
                  onClick={() => social("google")}
                >
                  Continue with Google
                </Button>
                {lovableHosted && (
                  <Button
                    className="lovable-auth-button h-11 w-full"
                    disabled={busy}
                    onClick={() => social("lovable")}
                  >
                    Continue with Lovable
                  </Button>
                )}
              </>
            )}
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <Button
                type="button"
                variant="link"
                onClick={() => {
                  setMode(mode === "signup" ? "signin" : "signup");
                  setError("");
                  setNotice("");
                  setOtpSentTo(null);
                }}
              >
                {mode === "signup" ? "Already have an account?" : "Create an account"}
              </Button>
              {mode !== "forgot" ? (
                <Button
                  type="button"
                  variant="link"
                  onClick={() => {
                    setMode("forgot");
                    setChannel("email");
                    setError("");
                    setNotice("");
                  }}
                >
                  Forgot password?
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="link"
                  onClick={() => {
                    setMode("signin");
                    setError("");
                    setNotice("");
                  }}
                >
                  Back to sign in
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      <Mentor
        pose="welcome"
        speech="You don't need to know everything to begin. We'll build your confidence one concept at a time."
      />
    </main>
  );
}
