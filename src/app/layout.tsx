import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Dev Agent Studio - Visual Software Development Workflows",
  description: "A low-code visual platform for managing software development agents and workflows. Build, deploy, and manage development processes with specialized AI agents.",
  keywords: "AI agents, software development, workflow automation, low-code, visual programming, DevOps, CI/CD",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div id="root">
          {children}
        </div>
      </body>
    </html>
  );
}