import { useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "../../styles/calendar-widget.css";

export default function CalendarWidget() {
  const [date, setDate] = useState(new Date());

  return (
    <div className="home-calendar-card">
      <Calendar
        onChange={setDate}
        value={date}
        formatMonthYear={(locale, currentDate) => {
          const month = currentDate.toLocaleString(locale, { month: "short" });
          const year = currentDate.getFullYear().toString().slice(-2);
          return `${month} '${year}`;
        }}
      />
      <p>Next Event:</p>
      <p>(WIP) {date.toDateString()}</p>
    </div>
  );
}
