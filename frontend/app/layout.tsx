import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Волонтёрство",
  description: "Сервис волонтёрских мероприятий",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}