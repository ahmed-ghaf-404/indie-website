import type { Event, CreateEventInput } from "../types/event";

const API = import.meta.env.VITE_API_URL as string;

export async function createEvent(data: CreateEventInput): Promise<Event> {
  const res = await fetch(`${API}/api/v1/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error("Failed to create event");
  }

  return res.json();
}

export async function getEvents(): Promise<Event[]> {
  const res = await fetch(`${API}/api/v1/events`);

  if (!res.ok) {
    throw new Error("Failed to fetch events");
  }

  return res.json();
}
