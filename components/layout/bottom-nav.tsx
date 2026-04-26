"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, CheckSquare, User, Sparkles } from "lucide-react"

const navItems = [
  { href: "/main", label: "홈", icon: Home },
  { href: "/main/todo", label: "Todo", icon: CheckSquare },
  { href: "/main/character", label: "캐릭터", icon: Sparkles },
  { href: "/main/profile", label: "내정보", icon: User },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50">
      <div className="max-w-md mx-auto px-4">
        <ul className="flex items-center justify-around h-16">
          {navItems.map((item) => {
            const isActive = pathname === item.href || 
              (item.href !== "/main" && pathname.startsWith(item.href))
            const Icon = item.icon

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`
                    flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-xl
                    transition-all duration-200
                    ${isActive 
                      ? "text-primary" 
                      : "text-muted-foreground hover:text-foreground"
                    }
                  `}
                >
                  <Icon 
                    className={`w-5 h-5 transition-transform duration-200 ${isActive ? "scale-110" : ""}`} 
                    strokeWidth={isActive ? 2.5 : 2}
                  />
                  <span className={`text-xs font-medium ${isActive ? "font-semibold" : ""}`}>
                    {item.label}
                  </span>
                  {isActive && (
                    <span className="absolute -bottom-0 w-8 h-0.5 bg-primary rounded-full" />
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}
