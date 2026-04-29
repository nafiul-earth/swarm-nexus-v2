import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import NotificationBar from "@/components/NotificationBar";

export const metadata: Metadata = {
  title: "Decision Mesh — Intelligence Layer",
  description:
    "Goal-driven, contract-based decision system for coordinating execution across systems and humans.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bg text-ink antialiased">
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 min-w-0 flex flex-col">
            <NotificationBar />
            <div className="flex-1 min-h-0">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}
