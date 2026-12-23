import type { Event } from "@/lib/types";

type Props = {
  event: Event;
  action?: React.ReactNode;
};

export default function EventCard({ event, action }: Props) {
  const date = new Date(event.eventDate).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <article className="rounded-md border border-gray-300 bg-white p-4">
      <h2 className="text-lg font-semibold">{event.title}</h2>
      <p className="mt-1 text-sm text-gray-500">{date}</p>
      <p className="mt-3 text-sm text-gray-700">{event.description}</p>
      <p className="mt-2 text-sm text-gray-500">Место: {event.location}</p>
      <p className="mt-1 text-sm text-gray-500">
        Участники: {event.registeredCount} из {event.participantLimit}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </article>
  );
}