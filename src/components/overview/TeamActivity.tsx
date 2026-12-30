import { Card } from "./Card";

export function TeamActivity() {
  return (
    <Card title="Team activity" aside="Not connected">
      <p className="mt-4 text-sm">Team activity is not connected yet.</p>
      <p className="mt-2 text-[11px] leading-relaxed text-muted">
        No activity feed is available from the organizer API, so nothing is
        shown here instead of sample activity.
      </p>
    </Card>
  );
}
