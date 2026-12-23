"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import { apiRequest } from "@/lib/api";

export default function CreateEventPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [participantLimit, setParticipantLimit] = useState("20");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await apiRequest("/events", {
        method: "POST",
        body: JSON.stringify({
          title,
          description,
          eventDate,
          location,
          participantLimit: Number(participantLimit),
        }),
      });
      router.push("/my-events");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось создать мероприятие");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Header />
      <div className="my-5">
        <Link href="/my-events" className="text-sm text-[#16834A] hover:underline">← Мои мероприятия</Link>
      </div>

      <h1 className="text-2xl font-bold">Новое мероприятие</h1>
      <p className="mb-5 mt-1 text-sm text-gray-500">Заполните информацию о мероприятии.</p>

      <form onSubmit={handleSubmit} className="max-w-xl space-y-4 rounded-md border border-gray-300 bg-white p-5">
        <div>
          <label htmlFor="title" className="mb-2 block text-sm font-medium">Название</label>
          <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Введите название" required className="w-full rounded-sm border border-gray-300 px-3 py-2 outline-none focus:border-green-700" />
        </div>

        <div>
          <label htmlFor="description" className="mb-2 block text-sm font-medium">Описание</label>
          <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Введите описание" rows={4} required className="w-full resize-y rounded-sm border border-gray-300 px-3 py-2 outline-none focus:border-green-700" />
        </div>

        <div>
          <label htmlFor="eventDate" className="mb-2 block text-sm font-medium">Дата мероприятия</label>
          <input id="eventDate" type="date" min={minDate} value={eventDate} onChange={(e) => setEventDate(e.target.value)} required className="w-full rounded-sm border border-gray-300 px-3 py-2 outline-none focus:border-green-700" />
        </div>

        <div>
          <label htmlFor="location" className="mb-2 block text-sm font-medium">Место проведения</label>
          <input id="location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Введите место" required className="w-full rounded-sm border border-gray-300 px-3 py-2 outline-none focus:border-green-700" />
        </div>

        <div>
          <label htmlFor="limit" className="mb-2 block text-sm font-medium">Количество участников</label>
          <input id="limit" type="number" min="1" value={participantLimit} onChange={(e) => setParticipantLimit(e.target.value)} required className="w-full rounded-sm border border-gray-300 px-3 py-2 outline-none focus:border-green-700" />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button disabled={loading} className="rounded-sm bg-[#16834A] px-5 py-2 text-white hover:bg-[#116B3B] disabled:opacity-60">
          {loading ? "Создание..." : "Создать мероприятие"}
        </button>
      </form>
    </main>
  );
}