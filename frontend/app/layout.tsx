import { Metadata } from "next";
import "./globals.css"

export const metadata: Metadata = {
  title: "Organization Asset & Event Request Tracker",
  description: "Sorsogon State University Organizations"
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
)
}