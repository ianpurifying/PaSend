"use client";

import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import { cn } from "@/lib/utils";

interface AppShellProps {
  children: React.ReactNode;
}

/**
 * AppShell conditionally wraps dashboard pages with the sidebar layout.
 * Landing page and public routes (/, /explore, /explore/[id]) render without sidebar.
 * Dashboard routes (/client/*, /freelancer/*, /dashboard) render with sidebar.
 */
export default function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();

  const dashboardPrefixes = ["/client", "/freelancer", "/dashboard"];
  const isDashboard = dashboardPrefixes.some((prefix) =>
    pathname.startsWith(prefix)
  );

  if (!isDashboard) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-[--color-bg]">
      <Sidebar />

      {/* Main content area - offset by sidebar width */}
      <main
        className={cn(
          "min-h-screen transition-all duration-300",
          "lg:ml-[240px]", // Default sidebar width
          "pb-20 lg:pb-0" // Bottom padding for mobile tab bar
        )}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-6 sm:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
