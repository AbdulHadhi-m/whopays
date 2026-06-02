import type { Metadata } from "next"
import Link from "next/link"
import { createMetadata } from "@/lib/seo"
import JsonLd from "@/components/shared/JsonLd"
import { breadcrumbSchema, faqPageSchema } from "@/lib/structured-data"
import { ArrowRight } from "lucide-react"

export const metadata: Metadata = createMetadata({
  title: "FAQ – WhoPay Bill Splitting Game",
  description: "Frequently asked questions about WhoPay. Learn how the spin wheel and dice games work, privacy, accounts, and more.",
  path: "/faq",
})

const faqs = [
  {
    question: "How does WhoPay work?",
    answer: "WhoPay is a fun social game that randomly selects who pays the bill. You add the names of everyone in your group, choose a game mode (spin wheel or dice roll), and let fate decide. The result is determined by server-side cryptographic random selection, ensuring complete fairness. It's perfect for restaurants, bars, parties, and any group setting where someone needs to pay.",
  },
  {
    question: "Is WhoPay free?",
    answer: "Yes! WhoPay is completely free to use. Every feature, game mode, and tool is available at no cost. There are no premium tiers, subscription plans, or hidden fees. We believe that deciding who pays the bill should be fun and accessible to everyone.",
  },
  {
    question: "Is the wheel truly random?",
    answer: "Absolutely. The wheel and dice outcomes are generated using cryptographically secure random number generation on our servers. Unlike client-side randomizers that can be predicted or manipulated, our server-side selection ensures that every participant has an exactly equal and completely unpredictable chance of being selected. The animation is purely visual — the result is determined fairly before the wheel spins.",
  },
  {
    question: "How does dice mode work?",
    answer: "Dice mode uses 3D virtual dice with realistic physics. You can choose from six different dice modes: Classic Dice (the sum determines the payer), Double Dice (two winners), Lucky Escape (one person escapes paying), Chaos Dice (unexpected rules), Elimination (last one standing pays), and Troll Mode (extreme challenges for experienced groups).",
  },
  {
    question: "Can I use it with friends?",
    answer: "Yes! WhoPay is designed specifically for groups of friends. You can add up to 20 participants per round, save groups for quick access, and track spin history to see who's been selected to pay the most. The app is built around social interaction and shared experiences.",
  },
  {
    question: "Do I need an account?",
    answer: "No account is required to use WhoPay. You can open the app, add names, and start spinning immediately. However, creating a free account gives you additional benefits like saving your game history, creating named groups, tracking achievements, and earning XP.",
  },
  {
    question: "Is my data secure?",
    answer: "Yes. WhoPay takes data security seriously. We use HTTPS encryption for all data transmission, cryptographically secure random number generation for game outcomes, and follow best practices for data storage. We do not sell, rent, or share your personal data with third parties. Game history is limited to participant names and outcomes — no financial or payment information is ever stored.",
  },
  {
    question: "Can I create groups?",
    answer: "Yes! Registered users can create named groups with custom emoji icons. Groups make it easy to start a game with your regular dining crew. Each group has its own member list, so you don't have to re-enter names every time. Perfect for weekly dinner clubs, regular lunch groups, and recurring gatherings.",
  },
  {
    question: "Can I save history?",
    answer: "Yes, registered users can save their spin and dice history. The history view shows past outcomes, including who was selected, which mode was used, and when it happened. You can filter by spin wheel or dice mode, and refresh to see the latest results. History helps track who's been &quot;unlucky&quot; the most times.",
  },
  {
    question: "Can I use it on mobile?",
    answer: "Yes! WhoPay is fully optimized for mobile devices. The interface works perfectly on smartphones and tablets, with touch-friendly controls, responsive layouts, and smooth animations. The app is a progressive web app that works in any modern mobile browser.",
  },
]

export default function FAQPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f5f0ff] to-white dark:from-[#0a0a1a] dark:to-[#0d0d2b]">
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "FAQ", path: "/faq" }])} />
      <JsonLd data={faqPageSchema(faqs)} />

      <div className="max-w-3xl mx-auto px-4 py-12 md:py-20">
        <section className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-[#7c3aed] via-[#ec4899] to-[#ff6d00] bg-clip-text text-transparent mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-[#7c3aed]/60 dark:text-[#9b8ec4] max-w-xl mx-auto">
            Everything you need to know about WhoPay. Can&apos;t find what you&apos;re looking for? <Link href="/contact" className="text-[#7c3aed] hover:underline">Contact us</Link>.
          </p>
        </section>

        <section className="space-y-4 mb-12">
          {faqs.map((faq, i) => (
            <details
              key={i}
              className="group p-6 rounded-2xl bg-white/70 dark:bg-[#12122a]/80 backdrop-blur-xl border border-[#7c3aed]/20 open:shadow-md transition-all"
            >
              <summary className="font-bold text-base text-[var(--foreground)] cursor-pointer list-none flex items-center justify-between">
                <span>{faq.question}</span>
                <span className="text-[#7c3aed] group-open:rotate-180 transition-transform flex-shrink-0 ml-4">▼</span>
              </summary>
              <p className="mt-4 text-sm text-[#7c3aed]/60 dark:text-[#9b8ec4] leading-relaxed">{faq.answer}</p>
            </details>
          ))}
        </section>

        <section className="text-center p-10 rounded-3xl bg-gradient-to-br from-[#7c3aed]/10 to-[#ec4899]/10 border border-[#7c3aed]/20">
          <h2 className="text-2xl font-black text-[var(--foreground)] mb-4">Still Have Questions?</h2>
          <p className="text-sm text-[#7c3aed]/60 dark:text-[#9b8ec4] max-w-xl mx-auto mb-6">
            We&apos;re here to help. Reach out and we&apos;ll get back to you as soon as possible.
          </p>
          <Link href="/contact" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#ec4899] text-white font-black text-base shadow-lg hover:shadow-xl transition-all">
            Contact Us <ArrowRight size={20} />
          </Link>
        </section>

        <section className="mt-12 text-center">
          <p className="text-xs text-[#7c3aed]/40">
            <Link href="/" className="text-[#7c3aed] hover:underline">Home</Link>{" · "}
            <Link href="/privacy" className="text-[#7c3aed] hover:underline">Privacy Policy</Link>{" · "}
            <Link href="/terms" className="text-[#7c3aed] hover:underline">Terms & Conditions</Link>
          </p>
        </section>
      </div>
    </main>
  )
}
