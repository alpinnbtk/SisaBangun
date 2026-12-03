import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin SisaBangun" },
  robots: { index: false, follow: false }, // admin pages never belong in search results
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh bg-gray-50">{children}</div>;
}
