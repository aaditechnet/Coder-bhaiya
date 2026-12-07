import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Calendar,
  LogOut,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  Upload,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { getSupabaseClient } from "@/integrations/supabase/client";
import { useStudent } from "@/context/student-state";
import {
  COUNTRY_DIAL_CODES,
  mapAuthError,
  normalizePhoneNumber,
  validateAvatarUrl,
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
import { mentorPoses, type MentorPose } from "@/config/mentor";
import { isLovableHosted, MENTOR_FALLBACK_IMAGE } from "@/hooks/use-mentor-asset";

function splitPhone(rawPhone: string | null | undefined): { dial: string; local: string } {
  if (!rawPhone) return { dial: "+91", local: "" };
  const sorted = [...COUNTRY_DIAL_CODES].sort((a, b) => b.dial.length - a.dial.length);
  const match = sorted.find((c) => rawPhone.startsWith(c.dial));
  if (match) {
    return { dial: match.dial, local: rawPhone.slice(match.dial.length) };
  }
  return { dial: "+91", local: rawPhone.replace(/^\+/, "") };
}

export function StudentProfile() {
  const { user, signOut } = useStudent();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [fullName, setFullName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [countryDial, setCountryDial] = useState("+91");
  const [phoneInput, setPhoneInput] = useState("");
  const [pose, setPose] = useState<MentorPose>("thumbs-up");
  const [avatarUrl, setAvatarUrl] = useState("");

  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [pwNotice, setPwNotice] = useState("");
  const [pwError, setPwError] = useState("");
  const [lovableHosted, setLovableHosted] = useState(false);

  useEffect(() => {
    setLovableHosted(isLovableHosted(window.location.hostname));
  }, []);

  const profile = useQuery({
    queryKey: ["student-profile", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const client = getSupabaseClient();
      if (!user || !client) return null;
      const { data, error: loadErr } = await client
        .from("profiles")
        .select("full_name,display_name,email,phone,avatar_pose,avatar_url,created_at,updated_at")
        .eq("id", user.id)
        .maybeSingle();
      if (loadErr) throw loadErr;
      return data;
    },
  });

  useEffect(() => {
    if (!user) return;
    const p = profile.data;
    const metaName =
      typeof user.user_metadata?.["full_name"] === "string"
        ? user.user_metadata["full_name"]
        : typeof user.user_metadata?.["display_name"] === "string"
          ? user.user_metadata["display_name"]
          : "";

    setFullName(p?.full_name || metaName || "");
    setDisplayName(p?.display_name || metaName.slice(0, 80) || "");
    setEmailInput(p?.email || user.email || "");
    const split = splitPhone(p?.phone || user.phone || "");
    setCountryDial(split.dial);
    setPhoneInput(split.local);
    if (p?.avatar_pose && p.avatar_pose in mentorPoses) {
      setPose(p.avatar_pose as MentorPose);
    }
    setAvatarUrl(p?.avatar_url || "");
  }, [profile.data, user]);

  if (!user) return null;

  const createdRaw = profile.data?.created_at || user.created_at;
  const createdFormatted = createdRaw
    ? new Date(createdRaw).toLocaleDateString("en-IN", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Available after first save";

  const poseAssetSrc = lovableHosted ? mentorPoses[pose].url : MENTOR_FALLBACK_IMAGE;
  const safeAvatarPreview = avatarUrl && !validateAvatarUrl(avatarUrl) ? avatarUrl : poseAssetSrc;

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const client = getSupabaseClient();
    if (!client || !user) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const cleanFull = fullName.trim();
      const cleanDisplay = (displayName.trim() || cleanFull).slice(0, 80);
      if (cleanFull.length < 2 || cleanFull.length > 120) {
        throw new Error("Full name must be between 2 and 120 characters.");
      }

      const cleanEmail = emailInput.trim();
      if (!cleanEmail && user.email) {
        throw new Error("Email address cannot be empty for an email-linked account.");
      }
      if (cleanEmail) {
        const emailErr = validateEmail(cleanEmail);
        if (emailErr) throw new Error(emailErr);
      }

      let normalizedPhone: string | null = null;
      if (phoneInput.trim()) {
        normalizedPhone = normalizePhoneNumber(countryDial, phoneInput);
        if (!normalizedPhone) {
          throw new Error("Enter a valid mobile number (7 to 15 digits with country code).");
        }
      }

      const cleanAvatar = avatarUrl.trim();
      const avatarErr = validateAvatarUrl(cleanAvatar);
      if (avatarErr) throw new Error(avatarErr);

      const { error: saveErr } = await client.from("profiles").upsert({
        id: user.id,
        full_name: cleanFull,
        display_name: cleanDisplay,
        email: cleanEmail || null,
        phone: normalizedPhone,
        avatar_pose: pose,
        avatar_url: cleanAvatar || null,
      });
      if (saveErr) throw saveErr;

      let authNote = "";
      if (cleanEmail && cleanEmail !== (user.email ?? "")) {
        const { error: emailUpdateErr } = await client.auth.updateUser({ email: cleanEmail });
        if (emailUpdateErr) {
          authNote = ` Profile saved, but email change failed: ${mapAuthError(emailUpdateErr)}`;
        } else {
          authNote = " Check your new email inbox to confirm the email change.";
        }
      }

      await queryClient.invalidateQueries({ queryKey: ["student-profile", user.id] });
      await profile.refetch();
      const savedMessage = `Profile saved.${authNote}`;
      setNotice(savedMessage);
      toast.success(savedMessage);
    } catch (err) {
      const msg = mapAuthError(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    const client = getSupabaseClient();
    if (!file || !client || !user) return;

    setUploading(true);
    setError("");
    setNotice("");

    try {
      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
      if (!allowedTypes.includes(file.type)) {
        throw new Error("Please upload a JPG, PNG, or WebP image.");
      }
      if (file.size > 2 * 1024 * 1024) {
        throw new Error("Profile picture must be 2 MB or smaller.");
      }
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const filePath = `${user.id}/avatar-${Date.now()}.${ext}`;
      const { error: uploadErr } = await client.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true, contentType: file.type });
      if (uploadErr) {
        throw new Error(
          "Avatar bucket upload is not enabled in Supabase Storage yet. Choose a Coder Bhaiya avatar or paste an https:// image URL instead.",
        );
      }
      const { data: pub } = client.storage.from("avatars").getPublicUrl(filePath);
      setAvatarUrl(pub.publicUrl);
      const uploadedMsg = "Image uploaded. Click Save profile to apply it.";
      setNotice(uploadedMsg);
      toast.success(uploadedMsg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Image upload failed.";
      setError(msg);
      toast.error(msg);
    } finally {
      e.target.value = "";
      setUploading(false);
    }
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    const client = getSupabaseClient();
    if (!client) return;

    setPwBusy(true);
    setPwError("");
    setPwNotice("");

    try {
      const check = validatePassword(newPassword);
      if (!check.valid) throw new Error(check.errors[0] ?? "Choose a stronger password.");
      if (newPassword !== confirmPassword) throw new Error("Passwords do not match.");

      const { error: pwErr } = await client.auth.updateUser({ password: newPassword });
      if (pwErr) throw pwErr;
      setNewPassword("");
      setConfirmPassword("");
      setPwNotice("Password updated successfully.");
      toast.success("Password updated successfully.");
    } catch (err) {
      const msg = mapAuthError(err);
      setPwError(msg);
      toast.error(msg);
    } finally {
      setPwBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-6 shadow-card">
        <div className="flex items-center gap-4">
          <img
            src={safeAvatarPreview}
            alt="Student profile avatar"
            className="size-16 rounded-xl border border-border object-cover"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = MENTOR_FALLBACK_IMAGE;
            }}
          />
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold text-foreground">
              {fullName || displayName || "Student"}
            </h2>
            <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="size-3.5" /> Member since {createdFormatted}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link to="/dashboard">Dashboard</Link>
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              await signOut();
              toast.success("Signed out safely.");
              await navigate({ to: "/auth", replace: true });
            }}
          >
            <LogOut className="size-4" /> Sign out
          </Button>
        </div>
      </div>

      <section className="rounded-xl border border-border bg-card p-6 shadow-card">
        <div className="flex items-center gap-2">
          <UserIcon className="size-5 text-primary" />
          <h2 className="text-xl font-bold">Profile details</h2>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Update your personal details. Changes persist in your private Supabase profile.
        </p>

        <form className="mt-6 space-y-5" onSubmit={handleSaveProfile}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="profile-full-name">Full name</Label>
              <Input
                id="profile-full-name"
                maxLength={120}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-2 h-11"
                required
              />
            </div>
            <div>
              <Label htmlFor="profile-display-name">Display name</Label>
              <Input
                id="profile-display-name"
                maxLength={80}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="mt-2 h-11"
                placeholder="Shown in your dashboard"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="profile-email" className="flex items-center gap-1.5">
                <Mail className="size-3.5" /> Email address
              </Label>
              <Input
                id="profile-email"
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="mt-2 h-11"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <Label htmlFor="profile-phone" className="flex items-center gap-1.5">
                <Phone className="size-3.5" /> Mobile number
              </Label>
              <div className="mt-2 grid grid-cols-[minmax(110px,auto)_minmax(0,1fr)] gap-2">
                <Select value={countryDial} onValueChange={setCountryDial}>
                  <SelectTrigger className="h-11" aria-label="Country code">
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
                  id="profile-phone"
                  type="tel"
                  inputMode="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="h-11"
                  placeholder="9876543210"
                />
              </div>
            </div>
          </div>

          <fieldset>
            <legend className="text-sm font-semibold">Profile picture</legend>
            <div className="mt-3 flex flex-wrap gap-3">
              {(["thumbs-up", "welcome", "coding", "teaching"] as const).map((p) => (
                <Button
                  key={p}
                  type="button"
                  size="icon"
                  variant={pose === p && !avatarUrl ? "secondary" : "outline"}
                  className="size-16"
                  aria-label={`Choose ${p} avatar`}
                  aria-pressed={pose === p && !avatarUrl}
                  onClick={() => {
                    setPose(p);
                    setAvatarUrl("");
                  }}
                >
                  <img
                    src={lovableHosted ? mentorPoses[p].url : MENTOR_FALLBACK_IMAGE}
                    alt=""
                    className="size-12 rounded-md object-cover object-top"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = MENTOR_FALLBACK_IMAGE;
                    }}
                  />
                </Button>
              ))}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
              <div>
                <Label htmlFor="profile-avatar-url" className="text-xs text-muted-foreground">
                  Or custom https:// image URL
                </Label>
                <Input
                  id="profile-avatar-url"
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  className="mt-1.5 h-11"
                  placeholder="https://example.com/avatar.jpg"
                />
              </div>
              <div className="flex items-end">
                <Label
                  htmlFor="profile-avatar-upload"
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-accent"
                >
                  <Upload className="size-4" />
                  {uploading ? "Uploading…" : "Upload photo"}
                  <input
                    id="profile-avatar-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAvatarUpload}
                    disabled={uploading}
                    className="sr-only"
                  />
                </Label>
              </div>
            </div>
          </fieldset>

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
          {profile.error && (
            <p
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
            >
              Saved profile could not load from the database.
            </p>
          )}

          <Button type="submit" disabled={busy} className="h-11">
            <Save className="size-4" /> {busy ? "Saving…" : "Save profile"}
          </Button>
        </form>
      </section>

      <section className="rounded-xl border border-border bg-card p-6 shadow-card">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-5 text-primary" />
          <h2 className="text-xl font-bold">Password management</h2>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Update your password with at least 8 characters, uppercase, lowercase, and a number.
        </p>
        <form className="mt-5 space-y-4" onSubmit={handlePasswordChange}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="profile-new-password">New password</Label>
              <Input
                id="profile-new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                maxLength={72}
                className="mt-2 h-11"
                required
              />
            </div>
            <div>
              <Label htmlFor="profile-confirm-password">Confirm new password</Label>
              <Input
                id="profile-confirm-password"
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
          </div>

          {pwError && (
            <p
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm font-medium text-destructive"
            >
              {pwError}
            </p>
          )}
          {pwNotice && (
            <p
              role="status"
              className="rounded-lg border border-success-border bg-success-surface px-3.5 py-2.5 text-sm font-medium text-success"
            >
              {pwNotice}
            </p>
          )}

          <Button type="submit" variant="outline" disabled={pwBusy} className="h-11">
            {pwBusy ? "Updating…" : "Update password"}
          </Button>
        </form>
      </section>
    </div>
  );
}
