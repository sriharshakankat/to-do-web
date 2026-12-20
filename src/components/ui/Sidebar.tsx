"use client"

import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  CalendarDays,
  Settings,
  Cloud,
  Tag,
} from "lucide-react"

const NAV_ITEMS = [
  { name: "My Tasks", icon: LayoutDashboard, href: "/" },
  { name: "Categories", icon: Tag, href: "/categories" },
  { name: "Calendar", icon: CalendarDays, href: "/calendar" },
  { name: "Cloud Sync", icon: Cloud, href: "/sync" },
  { name: "Settings", icon: Settings, href: "/settings" },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 flex-col border-r bg-background md:flex">
        <div className="border-b p-4">
          <h1 className="text-xl font-bold tracking-tight">To Do Cloud</h1>
        </div>

        <nav className="flex-1 space-y-2 p-4">
          {NAV_ITEMS.slice(0, 4).map((item) => {
            const isActive = pathname === item.href
            return (
              <button
                key={item.name}
                onClick={() => router.push(item.href)}
                className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </button>
            )
          })}
        </nav>

        <div className="border-t p-4">
          <button
            onClick={() => router.push("/settings")}
            className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
              pathname === "/settings"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            }`}
          >
            <Settings className="h-5 w-5" />
            Settings
          </button>
        </div>
      </aside>

      {/* Mobile bottom navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex border-t bg-background md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        aria-label="Primary"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href
          return (
            <button
              key={item.name}
              onClick={() => router.push(item.href)}
              className={`flex min-w-0 flex-1 flex-col items-center gap-1 px-1 py-2 text-[11px] font-medium transition-colors ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`}
              aria-current={isActive ? "page" : undefined}
            >
              <item.icon className="h-5 w-5" />
              <span className="w-full truncate text-center leading-none">{item.name}</span>
            </button>
          )
        })}
      </nav>
    </>
  )
}
