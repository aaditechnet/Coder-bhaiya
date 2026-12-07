import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { ThemeProvider } from "@/context/theme-context";
import { THEME_STORAGE_KEY } from "@/context/theme-state";
import { ThemeSegmentedControl, ThemeToggle } from "@/components/coder-bhaiya/theme-toggle";
import { DashboardSkeleton, EmptyState } from "@/components/coder-bhaiya/ui-patterns";
import {
  formatRelativeTime,
  recordRecentVisit,
  useRecentActivity,
} from "@/hooks/use-recent-activity";

describe("Theme system and persistence", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove("dark");
    document.documentElement.style.colorScheme = "";
  });

  it("toggles dark and light mode and persists preference", () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );

    const toggle = screen.getByRole("button", { name: /switch to dark mode/i });
    fireEvent.click(toggle);

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe("dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");

    const lightToggle = screen.getByRole("button", { name: /switch to light mode/i });
    fireEvent.click(lightToggle);

    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });

  it("restores saved dark preference and supports segmented control", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");

    render(
      <ThemeProvider>
        <ThemeSegmentedControl />
      </ThemeProvider>,
    );

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    const autoBtn = screen.getByRole("button", { name: /auto/i });
    fireEvent.click(autoBtn);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("system");
  });
});

describe("Recent activity tracking", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("records, deduplicates, caps at 6 items, and clears visits safely", () => {
    recordRecentVisit({ path: "https://evil.example", title: "Bad", category: "Test" });
    for (let i = 1; i <= 7; i += 1) {
      recordRecentVisit({ path: `/topic-${i}`, title: `Topic ${i}`, category: "CS" });
    }
    recordRecentVisit({ path: "/topic-2", title: "Topic 2 Updated", category: "CS" });

    const { result } = renderHook(() => useRecentActivity());
    expect(result.current.items).toHaveLength(6);
    expect(result.current.items[0]?.path).toBe("/topic-2");
    expect(result.current.items.some((item) => item.path.startsWith("http"))).toBe(false);

    act(() => {
      result.current.clear();
    });
    expect(result.current.items).toHaveLength(0);
  });

  it("formats relative timestamps cleanly", () => {
    expect(formatRelativeTime("invalid")).toBe("Recently");
    expect(formatRelativeTime(new Date().toISOString())).toBe("Just now");
    expect(formatRelativeTime(new Date(Date.now() - 5 * 60 * 1000).toISOString())).toBe("5m ago");
    expect(formatRelativeTime(new Date(Date.now() - 3 * 3600 * 1000).toISOString())).toBe("3h ago");
  });
});

describe("UI consistency patterns", () => {
  it("renders EmptyState and accessible DashboardSkeleton", () => {
    render(
      <>
        <EmptyState
          icon={<span data-testid="empty-icon" />}
          title="Nothing here yet"
          description="Open a lesson to start tracking."
        />
        <DashboardSkeleton />
      </>,
    );

    expect(screen.getByText("Nothing here yet")).toBeInTheDocument();
    expect(screen.getByLabelText("Loading dashboard")).toHaveAttribute("aria-busy", "true");
  });
});
