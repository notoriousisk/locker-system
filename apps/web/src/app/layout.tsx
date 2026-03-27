import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Locker System",
  description: "Public and admin interfaces for a digital locker system"
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>
        <div className="shell">
          <header className="topbar">
            <div>
              <p className="eyebrow">Locker System</p>
              <h1>Виртуальная камера хранения</h1>
            </div>
            <nav className="nav">
              <Link href="/">Public</Link>
              <Link href="/admin">Admin</Link>
            </nav>
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
