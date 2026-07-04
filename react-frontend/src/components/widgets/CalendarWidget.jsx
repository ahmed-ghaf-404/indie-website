import { useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "../../styles/calendar-widget.css";

export default function CalendarWidget() {
  const [date, setDate] = useState(new Date());

  const monthYear = date.toLocaleString("en-US", {
    month: "long",
  }) + " '" + date.getFullYear().toString().slice(-2);

  return (
    <div className="home-calendar-card">
      <h3 className="calendar-title">{monthYear}</h3>

      <Calendar
        showNavigation={false}
        onChange={setDate}
        value={date}
      />
    </div>
  );
}