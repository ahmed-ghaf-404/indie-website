import React from "react";

type Props = {
  eventName: string;
  eventDate: string;
  onChangeName: (val: string) => void;
  onChangeDate: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
};

export const EventForm: React.FC<Props> = ({
  eventName,
  eventDate,
  onChangeName,
  onChangeDate,
  onSubmit,
}) => {
  return (
    <form onSubmit={onSubmit} style={{ marginBottom: 20 }}>
      <input
        placeholder="Event name"
        value={eventName}
        onChange={(e) => onChangeName(e.target.value)}
      />
      <input
        type="datetime-local"
        value={eventDate}
        onChange={(e) => onChangeDate(e.target.value)}
      />
      <button type="submit">Create Event</button>
    </form>
  );
};

export default EventForm;
