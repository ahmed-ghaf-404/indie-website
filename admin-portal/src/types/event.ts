export interface Event {
  id: number;
  name: string;
  date: string;
}

export interface CreateEventInput {
  name: string;
  date: string;
}
