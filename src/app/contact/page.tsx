import type { Metadata } from "next"
import Link from "next/link"
import { createMetadata } from "@/lib/seo"
import JsonLd from "@/components/shared/JsonLd"
import { breadcrumbSchema } from "@/lib/structured-data"
import { ArrowRight, Mail, MessageSquare, Clock } from "lucide-react"

export const metadata: Metadata = createMetadata({
  title: "Contact Us – WhoPay",
  description: "Get in touch with the WhoPay team. We'd love to hear from you — whether it's feedback, questions, or partnership inquiries.",
  path: "/contact",
})

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f5f0ff] to-white dark:from-[#0a0a1a] dark:to-[#0d0d2b]">
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }])} />

      <div className="max-w-3xl mx-auto px-4 py-12 md:py-20">
        <section className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-[#7c3aed] via-[#ec4899] to-[#ff6d00] bg-clip-text text-transparent mb-4">
            Contact Us
          </h1>
          <p className="text-[#7c3aed]/60 dark:text-[#9b8ec4] max-w-xl mx-auto">
            Have a question, suggestion, or just want to say hi? We&apos;d love to hear from you.
          </p>
        </section>

        <section className="grid md:grid-cols-3 gap-6 mb-12">
          {[
            { icon: Mail, title: "Email", desc: "hello@whopay.me", action: "mailto:hello@whopay.me" },
            { icon: MessageSquare, title: "Feedback", desc: "Send us your thoughts", action: "mailto:hello@whopay.me?subject=Feedback" },
            { icon: Clock, title: "Response Time", desc: "Usually within 24 hours", action: null },
          ].map((item, i) => (
            <div key={i} className="p-6 rounded-2xl bg-white/70 dark:bg-[#12122a]/80 backdrop-blur-xl border border-[#7c3aed]/20 text-center">
              <item.icon className="w-8 h-8 text-[#7c3aed] mx-auto mb-3" />
              <h2 className="font-black text-sm text-[var(--foreground)] mb-1">{item.title}</h2>
              {item.action ? (
                <a href={item.action} className="text-xs text-[#7c3aed] hover:underline">{item.desc}</a>
              ) : (
                <p className="text-xs text-[#7c3aed]/60">{item.desc}</p>
              )}
            </div>
          ))}
        </section>

        <section className="p-10 rounded-3xl bg-white/70 dark:bg-[#12122a]/80 backdrop-blur-xl border border-[#7c3aed]/20">
          <h2 className="text-2xl font-black text-[var(--foreground)] mb-6 text-center">Send Us a Message</h2>
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-xs font-bold text-[var(--foreground)] mb-1">Name</label>
                <input
                  type="text"
                  id="name"
                  className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#0a0a1a] border border-[#7c3aed]/20 text-sm text-[var(--foreground)] outline-none focus:border-[#7c3aed] transition-colors"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-xs font-bold text-[var(--foreground)] mb-1">Email</label>
                <input
                  type="email"
                  id="email"
                  className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#0a0a1a] border border-[#7c3aed]/20 text-sm text-[var(--foreground)] outline-none focus:border-[#7c3aed] transition-colors"
                  placeholder="your@email.com"
                />
              </div>
            </div>
            <div>
              <label htmlFor="message" className="block text-xs font-bold text-[var(--foreground)] mb-1">Message</label>
              <textarea
                id="message"
                rows={5}
                className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#0a0a1a] border border-[#7c3aed]/20 text-sm text-[var(--foreground)] outline-none focus:border-[#7c3aed] transition-colors resize-none"
                placeholder="Tell us what's on your mind..."
              />
            </div>
            <div className="text-center">
              <button
                type="submit"
                disabled
                className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#ec4899] text-white font-black text-base shadow-lg opacity-60 cursor-not-allowed"
              >
                Send Message <ArrowRight size={20} />
              </button>
              <p className="text-[10px] text-[#7c3aed]/40 mt-2">Message sending coming soon. For now, email us directly.</p>
            </div>
          </div>
        </section>

        <section className="mt-12 text-center">
          <p className="text-xs text-[#7c3aed]/40">
            <Link href="/" className="text-[#7c3aed] hover:underline">Home</Link>{" · "}
            <Link href="/faq" className="text-[#7c3aed] hover:underline">FAQ</Link>{" · "}
            <Link href="/privacy" className="text-[#7c3aed] hover:underline">Privacy Policy</Link>{" · "}
            <Link href="/terms" className="text-[#7c3aed] hover:underline">Terms & Conditions</Link>
          </p>
        </section>
      </div>
    </main>
  )
}
