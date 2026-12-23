
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import EventCard from "@/components/EventCard";
import { apiRequest } from "@/lib/api";
import type { Event, User } from "@/lib/types";

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [myIds, setMyIds] = useState<number[]>([]);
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

    apiRequest("/events")
      .then(setEvents)
      .catch((err) => setError(err.message));

    if (currentUser.role === "volunteer") {
      apiRequest("/registrations/my")
        .then((items) =>
          setMyIds(items.map((item: { event_id: number }) => item.event_id))
        )
        .catch(() => setMyIds([]));
    }
  }, []);

  async function register(eventId: number) {
    setError("");

    try {
      await apiRequest("/registrations", {
        method: "POST",
        body: JSON.stringify({ event_id: eventId }),
      });

      setMyIds((ids) => [...ids, eventId]);

      setEvents((items) =>
        items.map((event) =>
          event.id === eventId
            ? { ...event, registeredCount: event.registeredCount + 1 }
            : event
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось записаться"
      );
    }
  }

  async function unregister(eventId: number) {
    setError("");

    try {
      await apiRequest(`/registrations/${eventId}`, {
        method: "DELETE",
      });

      setMyIds((ids) => ids.filter((id) => id !== eventId));

      setEvents((items) =>
        items.map((event) =>
          event.id === eventId
            ? {
                ...event,
                registeredCount: Math.max(0, event.registeredCount - 1),
              }
            : event
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось отписаться"
      );
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Header />

      <nav className="my-5 flex gap-5 text-sm">
        <Link
          className="font-semibold text-[#16834A]"
          href="/events"
        >
          Все мероприятия
        </Link>

        <Link
          className="text-[#16834A] hover:underline"
          href="/my-events"
        >
          Мои мероприятия
        </Link>
      </nav>

      <h1 className="text-2xl font-bold">Мероприятия</h1>

      <p className="mb-5 mt-1 text-sm text-gray-500">
        {user?.role === "volunteer"
          ? "Выберите мероприятие, в котором хотите принять участие."
          : "Здесь вы можете просматривать доступные мероприятия."}
      </p>

      {error && (
        <p className="mb-4 text-sm text-red-600">{error}</p>
      )}

      <div className="grid gap-4">
        {events.map((event) => {
          const registered = myIds.includes(event.id);
          const full =
            event.registeredCount >= event.participantLimit;

          return (
            <EventCard
              key={event.id}
              event={event}
              action={
                user?.role === "volunteer" ? (
                  registered ? (
                    <button
                      onClick={() => unregister(event.id)}
                      className="rounded-sm border border-red-500 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      Отписаться
                    </button>
                  ) : (
                    <button
                      disabled={full}
                      onClick={() => register(event.id)}
                      className="rounded-sm bg-[#16834A] px-4 py-2 text-sm text-white hover:bg-[#116B3B] disabled:cursor-not-allowed disabled:bg-gray-400"
                    >
                      {full ? "Нет свободных мест" : "Записаться"}
                    </button>
                  )
                ) : null
              }
            />
          );
        })}

        {events.length === 0 && !error && (
          <p className="text-sm text-gray-500">
            Пока мероприятий нет.
          </p>
        )}
      </div>
    </main>
  );
}
