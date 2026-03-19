import type { Metadata } from "next";
import "./globals.css";

// Мета-информация для вкладки браузера
export const metadata: Metadata = {
  title: "StudyFlow — планировщик и финансы для школьников и студентов",
  description:
    "Удобный сервис для планирования учёбы и жизни, напоминаний о делах и управления личными финансами.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>
        {children}
      </body>
    </html>
  );
}

