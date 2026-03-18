import React, { useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "./CalendarWidget.css";

const CalendarWidget = () => {
  const [date, setDate] = useState(new Date());

  return (
    <div className="home-calendar-card">
    <Calendar
      onChange={setDate}
      value={date}
      formatMonthYear={(locale, date) => {
        const month = date.toLocaleString(locale, { month: "short" });
        const year = date.getFullYear().toString().slice(-2);
        return `${month} '${year}`;
      }}
    />
      <p>Next Event:</p>
      <p>(WIP) {date.toDateString()}</p>
    </div>
  );
};

export default CalendarWidget;
