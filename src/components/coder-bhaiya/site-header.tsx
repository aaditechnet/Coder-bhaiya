import { Link, useNavigate } from "@tanstack/react-router";
import {
  ChevronDown,
  GitBranch,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { BrandMark } from "./brand-mark";
import { ThemeSegmentedControl, ThemeToggle } from "./theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { supportedLanguages, type LanguageCode } from "@/config/i18n";
import { useLanguage } from "@/context/language-context";
import { useMentorGuide } from "@/context/use-mentor-guide";
import { useStudent } from "@/context/student-state";

const primaryDesktopNav = [
  { key: "roadmap", label: "CS Roadmap", to: "/cs-roadmap" },
  { key: "languages", label: "Languages", to: "/programming-languages" },
  { key: "dsa", label: "DSA", to: "/dsa" },
  { key: "lab", label: "Coding Lab", to: "/coding-lab" },
  { key: "dashboard", label: "Dashboard", to: "/dashboard" },
] as const;

const exploreLinks = [
  { label: "Ask Coder Bhaiya", to: "/cs-mentor" },
  { label: "How Learning Works", to: "/learn" },
  { label: "Visual Learning", to: "/visual-learning" },
  { label: "Debugging Practice", to: "/debugging" },
  { label: "Sample Quiz", to: "/quiz" },
  { label: "Project Studio", to: "/cs-projects" },
  { label: "About", to: "/about" },
] as const;

const mobileNav = [
  { key: "home", to: "/" },
  { key: "learn", to: "/learn" },
  { key: "languages", to: "/programming-languages" },
  { key: "dsa", to: "/dsa" },
  { key: "visual", to: "/visual-learning" },
  { key: "lab", to: "/coding-lab" },
  { key: "about", to: "/about" },
  { key: "dashboard", to: "/dashboard" },
] as const;

export function SiteHeader() {
  const { language, setLanguage, text } = useLanguage();
  const { step } = useMentorGuide();
  const { user, signOut } = useStudent();
  const navigate = useNavigate();

  const studentLabel =
    (typeof user?.user_metadata?.["display_name"] === "string" &&
      user.user_metadata["display_name"]) ||
    (typeof user?.user_metadata?.["full_name"] === "string" && user.user_metadata["full_name"]) ||
    user?.email?.split("@")[0] ||
    user?.phone ||
    "Student";

  const LanguageSelect = ({ mobile = false }: { mobile?: boolean }) => (
    <Select value={language} onValueChange={(value) => setLanguage(value as LanguageCode)}>
      <SelectTrigger
        className={mobile ? "h-11 w-full" : "h-10 w-[112px]"}
        aria-label="Choose language"
      >
        <Languages className="size-4 text-primary" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {supportedLanguages.map((item) => (
          <SelectItem value={item.code} key={item.code}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  async function handleLogout() {
    await signOut();
    toast.success("Signed out safely.");
    await navigate({ to: "/auth", replace: true });
  }

  return (
    <>
      <header className="site-header sticky top-0 z-50 border-b border-border bg-header-backdrop backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            aria-label="Coder Bhaiya home"
            className="min-w-0 shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <BrandMark />
          </Link>

          <nav
            className="hidden min-w-0 items-center justify-center gap-1 xl:flex"
            aria-label="Main navigation"
          >
            {primaryDesktopNav.map((item) => (
              <Link
                key={item.key}
                to={item.to}
                className="relative whitespace-nowrap shrink-0 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                activeProps={{
                  className:
                    "text-primary font-semibold after:absolute after:inset-x-3 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-primary",
                }}
              >
                {item.key === "dashboard"
                  ? text.dashboard
                  : item.key === "languages"
                    ? text.languages
                    : item.key === "dsa"
                      ? text.dsa
                      : item.key === "lab"
                        ? text.lab
                        : item.label}
              </Link>
            ))}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  className="h-9 gap-1 px-3 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                  <span>Explore</span>
                  <ChevronDown className="size-3.5 opacity-70" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center" className="w-52">
                {exploreLinks.map((item) => (
                  <DropdownMenuItem key={item.to} asChild>
                    <Link to={item.to} className="w-full cursor-pointer">
                      {item.label}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>

          <div className="ml-auto hidden shrink-0 items-center gap-2 md:flex">
            <ThemeToggle compact />
            <LanguageSelect />

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 max-w-[190px] gap-2 px-3"
                    aria-label="Open account menu"
                  >
                    <User className="size-4 shrink-0 text-primary" />
                    <span className="truncate text-sm font-semibold">{studentLabel}</span>
                    <ChevronDown className="size-3.5 shrink-0 opacity-70" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="truncate font-normal">
                    <span className="block text-sm font-semibold text-foreground">
                      {studentLabel}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {user.email || user.phone || "Student account"}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard" className="cursor-pointer">
                      <LayoutDashboard /> Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/profile" className="cursor-pointer">
                      <User /> Profile & Password
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/cs-progress" className="cursor-pointer">
                      <GitBranch /> CS Skill Tree
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/cs-mentor" className="cursor-pointer">
                      <MessageCircle /> Ask Coder Bhaiya
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => void handleLogout()}
                    className="cursor-pointer text-destructive focus:text-destructive"
                  >
                    <LogOut /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Button
                  asChild
                  variant="ghost"
                  className={
                    step === 1 ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""
                  }
                >
                  <Link to="/auth" search={{ mode: "signin" }}>
                    {text.signIn}
                  </Link>
                </Button>
                <Button
                  asChild
                  className={
                    step === 1 ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""
                  }
                >
                  <Link to="/auth" search={{ mode: "signup" }}>
                    {text.signUp}
                  </Link>
                </Button>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 xl:hidden">
            <div className="md:hidden">
              <ThemeToggle compact />
            </div>
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Open navigation menu"
                  className="size-11"
                >
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent className="mobile-navigation w-[88vw] max-w-sm overflow-y-auto">
                <SheetHeader className="text-left">
                  <SheetTitle>
                    <BrandMark />
                  </SheetTitle>
                  <SheetDescription>Your next coding step is always easy to find.</SheetDescription>
                </SheetHeader>

                <nav className="mt-6 flex flex-col gap-1" aria-label="Mobile navigation">
                  <SheetClose asChild>
                    <Link
                      to="/cs-roadmap"
                      className="rounded-md bg-primary-soft px-3 py-3 text-sm font-bold text-primary"
                    >
                      CS Roadmap
                    </Link>
                  </SheetClose>
                  <SheetClose asChild>
                    <Link
                      to="/cs-mentor"
                      className="rounded-md px-3 py-3 text-base font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      Ask Coder Bhaiya
                    </Link>
                  </SheetClose>
                  {user && (
                    <SheetClose asChild>
                      <Link
                        to="/profile"
                        className="flex items-center gap-2 rounded-md px-3 py-3 text-base font-semibold text-foreground hover:bg-accent"
                      >
                        <User className="size-4 text-primary" /> Profile
                      </Link>
                    </SheetClose>
                  )}
                  {mobileNav.map((item) => (
                    <SheetClose asChild key={item.key}>
                      <Link
                        to={item.to}
                        activeOptions={{ exact: item.to === "/" }}
                        activeProps={{ className: "bg-accent text-foreground font-semibold" }}
                        className="rounded-md px-3 py-3 text-base font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                      >
                        {text[item.key]}
                      </Link>
                    </SheetClose>
                  ))}
                  <SheetClose asChild>
                    <Link
                      to="/debugging"
                      className="rounded-md px-3 py-3 text-base font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      Debugging Practice
                    </Link>
                  </SheetClose>
                  <SheetClose asChild>
                    <Link
                      to="/quiz"
                      className="rounded-md px-3 py-3 text-base font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      Sample Quiz
                    </Link>
                  </SheetClose>
                </nav>

                <div className="mt-6 space-y-3 border-t border-border pt-5">
                  <p className="text-xs font-semibold text-muted-foreground">
                    Appearance & Language
                  </p>
                  <ThemeSegmentedControl />
                  <LanguageSelect mobile />
                </div>

                <div
                  className={`mt-5 grid gap-2 ${user ? "grid-cols-1" : "grid-cols-2"} ${
                    step === 1
                      ? "rounded-md ring-2 ring-primary ring-offset-2 ring-offset-background"
                      : ""
                  }`}
                >
                  {user ? (
                    <SheetClose asChild>
                      <Button
                        variant="outline"
                        className="h-11 w-full"
                        onClick={() => void handleLogout()}
                      >
                        <LogOut className="size-4" /> Sign out
                      </Button>
                    </SheetClose>
                  ) : (
                    <>
                      <SheetClose asChild>
                        <Button asChild variant="outline" className="h-11">
                          <Link to="/auth" search={{ mode: "signin" }}>
                            {text.signIn}
                          </Link>
                        </Button>
                      </SheetClose>
                      <SheetClose asChild>
                        <Button asChild className="h-11">
                          <Link to="/auth" search={{ mode: "signup" }}>
                            {text.signUp}
                          </Link>
                        </Button>
                      </SheetClose>
                    </>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {step === 1 && !user && (
        <div className="border-b border-primary/30 bg-card px-5 py-3 md:hidden">
          <div className="mx-auto flex max-w-7xl gap-3">
            <Button asChild variant="outline" className="ring-2 ring-primary">
              <Link to="/auth" search={{ mode: "signin" }}>
                {text.signIn}
              </Link>
            </Button>
            <Button asChild className="ring-2 ring-primary">
              <Link to="/auth" search={{ mode: "signup" }}>
                {text.signUp}
              </Link>
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
