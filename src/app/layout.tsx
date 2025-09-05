import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HealthYou - เพื่อนคู่คิดสุขภาพคนไทย",
  description: "แอปพลิเคชันช่วยคำนวณ TDEE และติดตามสุขภาพสำหรับคนไทย",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" data-theme="healthyou">
      <body
        className="antialiased"
      >
        {children}
      </body>
    </html>
  );
}
