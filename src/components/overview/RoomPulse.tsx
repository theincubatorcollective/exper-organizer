import { Card } from "./Card";

export function RoomPulse() {
  return (
    <Card title="Tonight's room" aside="Not connected">
      <p className="mt-4 text-sm">Room reactions are not connected to Overview yet.</p>
      <p className="mt-2 text-[11px] leading-relaxed text-muted">
        Open Live Control for the live room. This panel will show real reactions
        once the organizer API exposes them here.
      </p>
    </Card>
  );
}
