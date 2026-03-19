import React, { useState, useEffect } from "react";
import { createEvent, getEvents } from "../api/events";
import type { Event } from "../types/event";
import { EventForm } from "../components/EventForm";
import { EventList } from "../components/EventList";
import { Layout } from "../components/Layout";

export const EventsPage: React.FC = () => {
  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [events, setEvents] = useState<Event[]>([]);

  async function loadEvents() {
    try {
      const data = await getEvents();
      setEvents(data);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createEvent({ name: eventName, date: eventDate });
      setEventName("");
      setEventDate("");
      loadEvents();
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <Layout>
      <h1>Events</h1>
      <EventForm
        eventName={eventName}
        eventDate={eventDate}
        onChangeName={setEventName}
        onChangeDate={setEventDate}
        onSubmit={handleSubmit}
      />
      <EventList events={events} />
    </Layout>
  );
};


export default EventsPage;
