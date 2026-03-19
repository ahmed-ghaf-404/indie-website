import React from "react";
import type { Event } from "../types/event";

type Props = {
  events: Event[];
};

export const EventList: React.FC<Props> = ({ events }) => {
  return (
    <ul>
      {events.map((e) => (
        <li key={e.id}>
          {e.name} — {new Date(e.date).toLocaleString()}
        </li>
      ))}
    </ul>
  );
};

export default EventList;
