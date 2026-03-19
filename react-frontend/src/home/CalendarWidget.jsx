import React, { useEffect, useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "./CalendarWidget.css";
import eventDot from "../assets/event-dot.webp";

// Helper to generate YYYY-MM-DD key (local date, avoids timezone issues)
const getDateKey = (datetimeStr) => {
  const d = new Date(datetimeStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const CalendarWidget = () => {
  const [events, setEvents] = useState({});
  const [date, setDate] = useState(new Date());

  // Fetch events from API
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch("http://localhost:8000/api/v1/events");
        const data = await response.json();

        const formattedEvents = {};

        data.forEach((event) => {
          const key = getDateKey(event.date);

          if (!formattedEvents[key]) {
            formattedEvents[key] = [];
          }

          const dateObj = new Date(event.date);
          formattedEvents[key].push({
            id: event.id,
            title: event.name,
            description: event.description,
            time: dateObj.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          });
        });

        setEvents(formattedEvents);
      } catch (err) {
        console.error("Failed to fetch Event:", err);
      }
    };

    fetchEvents();
  }, []);

  // Add class to days with events
  const tileClassName = ({ date, view }) => {
    if (view === "month") {
      const key = getDateKey(date);
      if (events[key]) return "event-day"; // CSS handles the dot
    }
    return null;
  };


  // Selected day's events
  const selectedKey = getDateKey(date);
  const selectedEvents = events[selectedKey] || [];

  return (
    <div className="home-calendar-card">
      <Calendar
        onChange={setDate}
        value={date}
        tileClassName={tileClassName}
        // Remove tileContent
        formatMonthYear={(locale, date) => {
          const month = date.toLocaleString(locale, { month: "short" });
          const year = date.getFullYear().toString().slice(-2);
          return `${month} '${year}`;
        }}
      />

      <div className="event-details">
        {selectedEvents.length > 0 ? (
          selectedEvents.map((event) => (
            <div key={event.id} className="event-item">
              <div className="event-header">
                <span className="event-time">{event.time}</span>
                <span className="event-title">{event.title}</span>
              </div>
              <div className="event-description">{event.description}</div>
            </div>
          ))
        ) : (
          <p className="no-events">No events today</p>
        )}
      </div>
    </div>
  );
};

export default CalendarWidget;
