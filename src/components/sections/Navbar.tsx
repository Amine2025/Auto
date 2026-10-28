"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { Menu, X, Phone, Calendar, Wrench, LogIn, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { GARAGE } from "@/lib/garage"
import { LoginDialog } from "@/components/admin/LoginDialog"
import { AdminPanel } from "@/components/admin/AdminPanel"

const NAV_LINKS = [
  { href: "#services", label: "Services" },
  { href: "#diagnostic", label: "Diagnostic" },
  { href: "#pneus", label: "Pneus" },
  { href: "#apropos", label: "À propos" },
  { href: "#rendezvous", label: "Rendez-vous" },
  { href: "#avis", label: "Avis" },
  { href: "#contact", label: "Contact" },
]

export function Navbar() {
  const { data: session, status } = useSession()
  const isAdmin =
    status === "authenticated" && (session?.user as { role?: string })?.role === "admin"

  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [loginOpen, setLoginOpen] = useState(false)
  const [adminOpen, setAdminOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const handleNavClick = (href: string) => {
    setOpen(false)
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: "smooth" })
  }

  // Called right after a successful login — open the admin panel automatically
  const handleLoginSuccess = () => {
    setAdminOpen(true)
  }

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          scrolled
            ? "bg-background/85 backdrop-blur-xl border-b border-border/60 shadow-lg shadow-black/30"
            : "bg-transparent"
        )}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 sm:h-20 items-center justify-between">
            {/* Logo */}
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault()
                window.scrollTo({ top: 0, behavior: "smooth" })
              }}
              className="flex items-center gap-2.5 group"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-primary/40 blur-lg rounded-full group-hover:bg-primary/60 transition-colors" />
                <div className="relative flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-orange-700 shadow-lg shadow-orange-900/40">
                  <Wrench className="h-5 w-5 sm:h-6 sm:w-6 text-primary-foreground" strokeWidth={2.5} />
                </div>
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-bold text-base sm:text-lg text-foreground tracking-tight">
                  Mécanique Auto
                </span>
                <span className="text-[10px] sm:text-xs font-semibold text-primary tracking-[0.2em] uppercase">
                  Paris
                </span>
              </div>
            </a>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.href}
                  onClick={() => handleNavClick(link.href)}
                  className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/50 rounded-md transition-colors"
                >
                  {link.label}
                </button>
              ))}
            </nav>

            {/* Desktop CTAs */}
            <div className="hidden lg:flex items-center gap-3">
              <a
                href={`tel:${GARAGE.phone}`}
                className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                <Phone className="h-4 w-4" />
                {GARAGE.phoneDisplay}
              </a>

              {/* Admin button: Connexion or Admin */}
              {isAdmin ? (
                <Button
                  onClick={() => setAdminOpen(true)}
                  className="gap-1.5 bg-primary/15 border border-primary/40 text-primary hover:bg-primary/25 animate-pulse-glow"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin
                </Button>
              ) : (
                <Button
                  onClick={() => setLoginOpen(true)}
                  variant="outline"
                  className="gap-1.5"
                >
                  <LogIn className="h-4 w-4" />
                  Connexion
                </Button>
              )}

              <Button
                onClick={() => handleNavClick("#rendezvous")}
                className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/30"
              >
                <Calendar className="h-4 w-4" />
                Prendre RDV
              </Button>
            </div>

            {/* Mobile toggle */}
            <button
              className="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-md hover:bg-accent/50 transition-colors"
              onClick={() => setOpen((v) => !v)}
              aria-label="Menu"
            >
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <div
          className={cn(
            "lg:hidden overflow-hidden transition-all duration-300 bg-background/95 backdrop-blur-xl border-b border-border/60",
            open ? "max-h-[520px] opacity-100" : "max-h-0 opacity-0"
          )}
        >
          <nav className="container mx-auto px-4 py-4 flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.href}
                onClick={() => handleNavClick(link.href)}
                className="px-4 py-3 text-left text-base font-medium text-foreground hover:bg-accent/50 rounded-md transition-colors"
              >
                {link.label}
              </button>
            ))}
            <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-border/60">
              <a
                href={`tel:${GARAGE.phone}`}
                className="flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium border border-border rounded-md hover:bg-accent/50"
              >
                <Phone className="h-4 w-4" />
                {GARAGE.phoneDisplay}
              </a>
              {isAdmin ? (
                <Button
                  onClick={() => {
                    setOpen(false)
                    setAdminOpen(true)
                  }}
                  className="gap-1.5 bg-primary/15 border border-primary/40 text-primary hover:bg-primary/25"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Espace Admin
                </Button>
              ) : (
                <Button
                  onClick={() => {
                    setOpen(false)
                    setLoginOpen(true)
                  }}
                  variant="outline"
                  className="gap-1.5"
                >
                  <LogIn className="h-4 w-4" />
                  Connexion Admin
                </Button>
              )}
              <Button
                onClick={() => handleNavClick("#rendezvous")}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <Calendar className="h-4 w-4" />
                Prendre rendez-vous
              </Button>
            </div>
          </nav>
        </div>
      </header>

      {/* Login dialog */}
      <LoginDialog
        open={loginOpen}
        onOpenChange={setLoginOpen}
        onSuccess={handleLoginSuccess}
      />

      {/* Admin panel (only renders when admin is logged in) */}
      {isAdmin && <AdminPanel open={adminOpen} onOpenChange={setAdminOpen} />}
    </>
  )
}
