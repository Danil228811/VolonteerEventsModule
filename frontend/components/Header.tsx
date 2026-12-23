"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Header() {
  const router = useRouter();

  function logout() {
    localStorage.removeItem("user");
    router.push("/");
  }

  return (
    <header className="flex items-center justify-between border-b border-gray-300 pb-4">
      <Link href="/events" className="text-xl font-bold text-[#222222]">
        Волонтёрство
      </Link>
      <button onClick={logout} className="text-sm text-[#16834A] hover:underline">
        Выйти
      </button>
    </header>
  );
}