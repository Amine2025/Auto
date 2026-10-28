import { Navbar } from "@/components/sections/Navbar"
import { Hero } from "@/components/sections/Hero"
import { Stats } from "@/components/sections/Stats"
import { Services } from "@/components/sections/Services"
import { Diagnostic } from "@/components/diagnostic/Diagnostic"
import { TireQuote } from "@/components/diagnostic/TireQuote"
import { About } from "@/components/sections/About"
import { Booking } from "@/components/sections/Booking"
import { Reviews } from "@/components/sections/Reviews"
import { CTA } from "@/components/sections/CTA"
import { Footer } from "@/components/sections/Footer"
import { ChatWidget } from "@/components/chat/ChatWidget"

export default function Home() {
  return (
    <div className="relative min-h-screen flex flex-col bg-background">
      {/* Subtle ambient gradient */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute top-0 left-1/4 h-[500px] w-[500px] rounded-full bg-primary/5 blur-[150px]" />
        <div className="absolute bottom-1/4 right-0 h-[400px] w-[400px] rounded-full bg-orange-600/5 blur-[120px]" />
      </div>

      <Navbar />

      <main className="flex-1">
        <Hero />
        <Stats />
        <Services />
        <Diagnostic />
        <TireQuote />
        <About />
        <Booking />
        <Reviews />
        <CTA />
      </main>

      <Footer />

      {/* Floating AI chatbot assistant */}
      <ChatWidget />
    </div>
  )
}
