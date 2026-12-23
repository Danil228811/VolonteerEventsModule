
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import EventCard from "@/components/EventCard";
import { apiRequest } from "@/lib/api";
import type { Event, User } from "@/lib/types";

export default function MyEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedUser = localStorage.getItem("user");

    if (!savedUser) {
      window.location.href = "/";
      return;
    }

    const currentUser = JSON.parse(savedUser) as User;
    setUser(currentUser);

    const path =
      currentUser.role === "organizer"
        ? "/events/my"
        : "/registrations/my-events";

    apiRequest(path)
      .then(setEvents)
      .catch((err) => setError(err.message));
  }, []);

  async function deleteEvent(eventId: number) {
    const confirmed = window.confirm(
      "Вы действительно хотите удалить это мероприятие? Все заявки участников также будут удалены."
    );

    if (!confirmed) return;

    setError("");

    try {
      await apiRequest(`/events/${eventId}`, {
        method: "DELETE",
      });

      setEvents((items) =>
        items.filter((event) => event.id !== eventId)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Не удалось удалить мероприятие"
      );
    }
  }

  async function unregister(eventId: number) {
    const confirmed = window.confirm(
      "Вы действительно хотите отписаться от мероприятия?"
    );

    if (!confirmed) return;

    setError("");

    try {
      await apiRequest(`/registrations/${eventId}`, {
        method: "DELETE",
      });

      setEvents((items) =>
        items.filter((event) => event.id !== eventId)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Не удалось отписаться"
      );
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Header />

      <nav className="my-5 flex gap-5 text-sm">
        <Link
          className="text-[#16834A] hover:underline"
          href="/events"
        >
          Все мероприятия
        </Link>

        <Link
          className="font-semibold text-[#16834A]"
          href="/my-events"
        >
          Мои мероприятия
        </Link>
      </nav>

      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Мои мероприятия</h1>

          <p className="mt-1 text-sm text-gray-500">
            {user?.role === "organizer"
              ? "Созданные вами мероприятия."
              : "Мероприятия, в которых вы участвуете."}
          </p>
        </div>

        {user?.role === "organizer" && (
          <Link
            href="/create-event"
            aria-label="Создать мероприятие"
            className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#16834A] text-2xl text-white hover:bg-[#116B3B]"
          >
            +
          </Link>
        )}
      </div>

      {error && (
        <p className="mb-4 text-sm text-red-600">{error}</p>
      )}

      <div className="grid gap-4">
        {events.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            action={
              user?.role === "organizer" ? (
                <button
                  onClick={() => deleteEvent(event.id)}
                  className="rounded-sm border border-red-500 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  Удалить
                </button>
              ) : user?.role === "volunteer" ? (
                <button
                  onClick={() => unregister(event.id)}
                  className="rounded-sm border border-red-500 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  Отписаться
                </button>
              ) : null
            }
          />
        ))}

        {events.length === 0 && !error && (
          <p className="text-sm text-gray-500">
            Здесь пока ничего нет.
          </p>
        )}
      </div>
    </main>
  );
}
