"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest, hashPassword } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const passwordHash = await hashPassword(password);
      const data = await apiRequest("/login", {
        method: "POST",
        body: JSON.stringify({ name, passwordHash }),
      });

      // Ожидается ответ сервера: { user: { id, name, role } }.
      const user = data.user || data;
      localStorage.setItem("user", JSON.stringify(user));
      router.push("/events");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось войти");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-[350px]">

        <form onSubmit={handleLogin} className="rounded-md border border-gray-300 bg-white p-5">
          <h2 className="mb-5 text-xl font-semibold">Авторизация</h2>

          <label className="mb-2 block text-sm font-medium" htmlFor="name">Логин</label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Введите логин"
            autoComplete="username"
            required
            className="mb-4 w-full rounded-sm border border-gray-300 px-3 py-2 outline-none focus:border-green-700"
          />

          <label className="mb-2 block text-sm font-medium" htmlFor="password">Пароль</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Введите пароль"
            autoComplete="current-password"
            required
            className="mb-4 w-full rounded-sm border border-gray-300 px-3 py-2 outline-none focus:border-green-700"
          />

          {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

          <button disabled={loading} className="w-full rounded-sm bg-[#16834A] py-2 text-white hover:bg-[#116B3B] disabled:opacity-60">
            {loading ? "Вход..." : "Войти"}
          </button>
        </form>
      </div>
    </main>
  );
}