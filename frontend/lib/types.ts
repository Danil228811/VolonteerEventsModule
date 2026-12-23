export type Role = "volunteer" | "organizer";

export type User = {
  id: number;
  name: string;
  role: Role;
};

export type Event = {
  id: number;
  title: string;
  description: string;
  eventDate: string;
  location: string;
  participantLimit: number;
  registeredCount: number;
  status?: string;
};