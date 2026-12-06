import Badge from "./Badge";
import { spotsBadge } from "../lib/format";

export default function Availability({ event }) {
  const b = spotsBadge(event);
  return <Badge tone={b.tone} icon={b.icon}>{b.label}</Badge>;
}