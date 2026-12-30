import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import type { ComingUpItem, Overview } from "@/lib/overview/types";
import { AttentionList } from "./AttentionList";
import { ComingUp } from "./ComingUp";
import { LiveEventCard } from "./LiveEventCard";
import { PageHeading } from "./PageHeading";
import { RoomPulse } from "./RoomPulse";
import { TeamActivity } from "./TeamActivity";

const summary = {
  id: "e1",
  title: "Neon Solstice",
  status: "published",
  startsAt: "2026-10-25T19:00:00Z",
  endsAt: "2026-10-26T02:30:00Z",
  venue: { name: "Landmark Beach", city: "Lagos" },
};

type Hero = NonNullable<Overview["hero"]>;

const liveHero: Hero = {
  mode: "live",
  event: summary,
  detail: {
    ...summary,
    coverImageUrl: "https://img.test/cover.jpg",
    timezone: "Africa/Lagos",
    capacity: 1240,
    venue: { name: "Landmark Beach", city: "Lagos", address: "Victoria Island" },
  },
  checkedIn: 1216,
  attendees: 1240,
  checkedInCapped: false,
};

describe("PageHeading", () => {
  test("shows the heading, today's date and the strapline", () => {
    render(<PageHeading now={new Date("2026-10-25T12:00:00Z")} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "The night, in view." }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Sunday, 25 October 2026 · Your events, from first idea to last memory.",
      ),
    ).toBeInTheDocument();
  });

  test("Create event opens the setup flow", () => {
    render(<PageHeading now={new Date("2026-10-25T12:00:00Z")} />);
    expect(screen.getByRole("link", { name: "Create event" })).toHaveAttribute(
      "href",
      "/events/setup/basics",
    );
  });
});

describe("LiveEventCard", () => {
  test("shows a live event with its badge, title, window and venue", () => {
    render(<LiveEventCard hero={liveHero} />);
    expect(screen.getByText("LIVE NOW · Africa/Lagos · UTC+01:00")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Neon Solstice" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("25 Oct, 20:00 → 26 Oct, 03:30 WAT"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Landmark Beach · Victoria Island, Lagos"),
    ).toBeInTheDocument();
  });

  test("shows check-in numbers without inventing live activity", () => {
    render(<LiveEventCard hero={liveHero} />);
    expect(screen.getByText("1,216")).toBeInTheDocument();
    expect(screen.getByText("checked in / 1,240 attendees")).toBeInTheDocument();
    expect(screen.queryByText("876")).not.toBeInTheDocument();
    expect(
      screen.getByText("active participants are shown in Live Control"),
    ).toBeInTheDocument();
  });

  test("Open Live Control and Check in guests link to their pages", () => {
    render(<LiveEventCard hero={liveHero} />);
    expect(screen.getByRole("link", { name: "Open Live Control" })).toHaveAttribute(
      "href",
      `/live-control?experienceId=${liveHero.event.id}`,
    );
    expect(screen.getByRole("link", { name: "Check in guests" })).toHaveAttribute(
      "href",
      `/attendees?experienceId=${liveHero.event.id}`,
    );
  });

  test("an upcoming event says UP NEXT and hides the live-activity number", () => {
    render(<LiveEventCard hero={{ ...liveHero, mode: "upcoming" }} />);
    expect(screen.getByText("UP NEXT · Africa/Lagos · UTC+01:00")).toBeInTheDocument();
    expect(
      screen.queryByText("active participants are shown in Live Control"),
    ).not.toBeInTheDocument();
  });

  test("zero attendees reads as 0, never NaN", () => {
    render(
      <LiveEventCard
        hero={{ ...liveHero, checkedIn: 0, attendees: 0 }}
      />,
    );
    expect(screen.getByText("checked in / 0 attendees")).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent("NaN");
  });

  test("a capped count is shown as a lower bound", () => {
    render(
      <LiveEventCard
        hero={{ ...liveHero, checkedIn: 1850, attendees: 3200, checkedInCapped: true }}
      />,
    );
    expect(screen.getByText("1,850+")).toBeInTheDocument();
    expect(screen.getByText("checked in / 3,200 attendees")).toBeInTheDocument();
  });

  test("without a cover image falls back to a local cover asset", () => {
    const { container } = render(
      <LiveEventCard
        hero={{ ...liveHero, detail: { ...liveHero.detail, coverImageUrl: null } }}
      />,
    );
    const img = container.querySelector("img");
    expect(img).not.toBeNull();
    expect(img?.getAttribute("src")).toMatch(/^\/(events|overview)\//);
  });

  test("a venue with no name or address still reads cleanly", () => {
    render(
      <LiveEventCard
        hero={{
          ...liveHero,
          detail: {
            ...liveHero.detail,
            venue: { name: null, city: "Lagos", address: null },
          },
        }}
      />,
    );
    expect(screen.getByText("Lagos")).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent("null");
  });
});

const row = (id: string, title: string, startsAt: string, tz: string, name: string | null, city: string | null): ComingUpItem => ({
  id,
  title,
  status: "published",
  startsAt,
  endsAt: startsAt,
  timezone: tz,
  venue: { name, city },
});

describe("ComingUp", () => {
  const items = [
    row("a", "Sound/Scape", "2026-10-31T18:00:00Z", "Africa/Lagos", "Terra Kulture", "Lagos"),
    row("b", "Rooftop Sessions", "2026-11-06T18:30:00Z", "Europe/London", null, "London"),
  ];

  test("lists each event with its own local time and zone", () => {
    render(<ComingUp items={items} total={2} />);
    expect(screen.getByText("Sound/Scape")).toBeInTheDocument();
    expect(
      screen.getByText("31 Oct · 19:00 WAT · Terra Kulture · Lagos"),
    ).toBeInTheDocument();
    expect(screen.getByText("Rooftop Sessions")).toBeInTheDocument();
    expect(screen.getByText("6 Nov · 18:30 GMT · London")).toBeInTheDocument();
  });

  test("appends capacity when places are known", () => {
    render(
      <ComingUp
        items={[
          {
            ...items[0],
            placesTaken: 683,
            capacity: 900,
          },
        ]}
        total={1}
      />,
    );
    expect(
      screen.getByText("31 Oct · 19:00 WAT · Terra Kulture · Lagos · 683 / 900 places"),
    ).toBeInTheDocument();
  });

  test("the header counts every upcoming event, singular or plural", () => {
    const { rerender } = render(<ComingUp items={items} total={6} />);
    expect(screen.getByText("6 events")).toBeInTheDocument();
    rerender(<ComingUp items={items.slice(0, 1)} total={1} />);
    expect(screen.getByText("1 event")).toBeInTheDocument();
  });

  test("Manage is shown but disabled", () => {
    render(<ComingUp items={items} total={2} />);
    for (const el of screen.getAllByText(/Manage/)) {
      expect(el).toHaveAttribute("aria-disabled", "true");
    }
  });

  test("says so when there is nothing coming up", () => {
    render(<ComingUp items={[]} total={0} />);
    expect(screen.getByText("No upcoming events yet.")).toBeInTheDocument();
    expect(screen.queryByText("0 events")).not.toBeInTheDocument();
  });
});

describe("RoomPulse", () => {
  test("says reactions are not connected instead of showing sample data", () => {
    render(<RoomPulse />);
    expect(screen.getByRole("heading", { name: /Tonight's room/ })).toBeInTheDocument();
    expect(screen.getByText(/Room reactions are not connected/)).toBeInTheDocument();
    expect(screen.queryByText(/312 reactions/)).not.toBeInTheDocument();
  });
});

describe("AttentionList", () => {
  const items = [
    { title: "Art X is still a draft", detail: "Berlin · Venue and access need review", action: "Continue", href: "/events/setup/basics?id=art-x" },
    { title: "13 moments waiting for review", detail: "Neon Solstice · Oldest submission 2 min ago", action: "Review" },
  ];

  test("lists each item with its detail and action", () => {
    render(<AttentionList items={items} />);
    expect(
      screen.getByRole("heading", { name: "Your attention, in order" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Art X is still a draft")).toBeInTheDocument();
    expect(
      screen.getByText("Berlin · Venue and access need review"),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Continue/ })).toHaveAttribute("href", "/events/setup/basics?id=art-x");
    expect(screen.getByText(/Review/)).toHaveAttribute("aria-disabled", "true");
  });

  test("says so when nothing needs attention", () => {
    render(<AttentionList items={[]} />);
    expect(screen.getByText("Nothing needs you right now.")).toBeInTheDocument();
  });
});

describe("TeamActivity", () => {
  test("says activity is not connected instead of showing sample activity", () => {
    render(<TeamActivity />);
    expect(screen.getByRole("heading", { name: /Team activity/ })).toBeInTheDocument();
    expect(screen.getByText(/Team activity is not connected yet/)).toBeInTheDocument();
    expect(screen.queryByText(/Kemi approved/)).not.toBeInTheDocument();
  });
});
