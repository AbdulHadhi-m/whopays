import type { Metadata } from "next"
import Link from "next/link"
import { createMetadata } from "@/lib/seo"
import JsonLd from "@/components/shared/JsonLd"
import { breadcrumbSchema, faqPageSchema } from "@/lib/structured-data"
import { ArrowRight, Shield, Zap, Users, Smartphone } from "lucide-react"

export const metadata: Metadata = createMetadata({
  title: "Random Bill Payer – Fair & Fun Way to Choose Who Pays",
  description: "Need a random bill payer? WhoPay randomly selects who pays the bill using a spin wheel or dice roll. Fair, transparent, and completely free.",
  path: "/random-bill-payer",
})

const faqs = [
  { question: "How does the random bill payer work?", answer: "You add the names of everyone sharing the bill, and WhoPay randomly selects one person to pay. The selection is done server-side using cryptographic random algorithms, ensuring complete fairness. You can choose between a spin wheel or dice roll for the reveal." },
  { question: "Is the random selection truly random?", answer: "Yes. The random selection is performed on our server using cryptographically secure random number generation. Unlike client-side randomizers, our method cannot be predicted, manipulated, or influenced in any way. Every participant has an exactly equal chance of being selected." },
  { question: "Can I use the random bill payer without an account?", answer: "Yes! You can start using WhoPay immediately without creating an account. Just open the app, add names, and spin. Creating an account gives you access to history tracking, group saving, and achievements." },
  { question: "What if someone is not present to be selected?", answer: "Only the names you add to the wheel or dice are eligible for selection. You have full control over who participates in each round. Remove anyone who shouldn't be included before you spin." },
]

export default function RandomBillPayerPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f5f0ff] to-white dark:from-[#0a0a1a] dark:to-[#0d0d2b]">
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Random Bill Payer", path: "/random-bill-payer" }])} />
      <JsonLd data={faqPageSchema(faqs)} />

      <div className="max-w-4xl mx-auto px-4 py-12 md:py-20">
        <section className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-black bg-gradient-to-r from-[#7c3aed] via-[#ec4899] to-[#ff6d00] bg-clip-text text-transparent mb-6">
            Random Bill Payer
          </h1>
          <p className="text-lg md:text-xl text-[#7c3aed]/70 dark:text-[#9b8ec4] max-w-2xl mx-auto leading-relaxed mb-8">
            The fairest way to decide who pays. No arguments, no volunteering, no calculators. Just pure random selection 
            that everyone can trust. Add names, spin the wheel, and let fate choose the bill payer.
          </p>
          <Link href="/" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#ec4899] text-white font-black text-base shadow-lg hover:shadow-xl transition-all">
            Pick a Random Payer <ArrowRight size={20} />
          </Link>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6">Why Use a Random Bill Payer?</h2>
          <div className="text-[#7c3aed]/60 dark:text-[#9b8ec4] space-y-4 leading-relaxed">
            <p>
              Deciding who pays the bill is one of life&apos;s most persistent social challenges. Whether it&apos;s a business lunch, 
              a double date, or a large group dinner, someone has to foot the bill. Traditional methods are flawed: splitting 
              evenly isn&apos;t fair to light eaters, taking turns requires tracking, and volunteers are rare.
            </p>
            <p>
              A random bill payer eliminates all of these problems. By using cryptographic random selection, every person has 
              an exactly equal chance of being chosen. The result is transparent, fair, and final. No one can argue with 
              randomness — everyone agreed to the rules before the spin or roll.
            </p>
            <p>
              WhoPay takes the random bill payer concept and elevates it with entertainment. The spin wheel provides a 
              dramatic, visual experience that builds suspense. The dice adds variety with multiple game modes. Both methods 
              are backed by the same server-side random selection, so you get the fairness of a random picker with the fun 
              of a game show.
            </p>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6">Features You&apos;ll Love</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { icon: Shield, title: "Cryptographically Random", desc: "Server-side secure random number generation ensures every outcome is truly fair and unpredictable." },
              { icon: Users, title: "Up to 20 Participants", desc: "Add everyone in your group. The wheel and dice handle large groups with ease." },
              { icon: Zap, title: "Instant Results", desc: "No waiting. Spin or roll and get an immediate result with dramatic animations." },
              { icon: Smartphone, title: "Works on Any Device", desc: "Mobile-optimized design works perfectly on phones, tablets, and desktop browsers." },
            ].map((f, i) => (
              <div key={i} className="p-5 rounded-2xl bg-white/70 dark:bg-[#12122a]/80 backdrop-blur-xl border border-[#7c3aed]/20">
                <f.icon className="w-8 h-8 text-[#7c3aed] mb-3" />
                <h3 className="font-black text-sm text-[var(--foreground)] mb-1">{f.title}</h3>
                <p className="text-xs text-[#7c3aed]/60 dark:text-[#9b8ec4]">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6">When to Use a Random Bill Payer</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { title: "Business Lunches", desc: "Avoid the awkward 'who expensing this?' conversation with a random pick." },
              { title: "First Dates", desc: "Take the pressure off by letting the wheel decide who pays on a first date." },
              { title: "Group Vacations", desc: "Use the random payer for dinners, activities, and group expenses." },
              { title: "Double Dates", desc: "Four people, one bill. Let the wheel make it fair." },
              { title: "Team Celebrations", desc: "Celebrate wins by randomly selecting who treats the team." },
              { title: "Family Dinners", desc: "Make family meals more exciting with a random bill payer challenge." },
            ].map((item, i) => (
              <div key={i} className="p-4 rounded-2xl bg-white/50 dark:bg-[#12122a]/50 border border-[#7c3aed]/10">
                <h3 className="font-black text-xs text-[var(--foreground)] mb-1">{item.title}</h3>
                <p className="text-[10px] text-[#7c3aed]/60 dark:text-[#9b8ec4]">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-8 text-center">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <details key={i} className="group p-5 rounded-2xl bg-white/70 dark:bg-[#12122a]/80 backdrop-blur-xl border border-[#7c3aed]/20 open:shadow-md">
                <summary className="font-bold text-sm text-[var(--foreground)] cursor-pointer list-none flex items-center justify-between">
                  {faq.question}
                  <span className="text-[#7c3aed] group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <p className="mt-3 text-xs text-[#7c3aed]/60 dark:text-[#9b8ec4] leading-relaxed">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="text-center p-10 rounded-3xl bg-gradient-to-br from-[#7c3aed]/10 to-[#ec4899]/10 border border-[#7c3aed]/20">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-4">Let Fate Decide</h2>
          <p className="text-sm text-[#7c3aed]/60 dark:text-[#9b8ec4] max-w-xl mx-auto mb-6">
            Stop debating. Start spinning. The fairest random bill payer on the web.
          </p>
          <Link href="/" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#ec4899] text-white font-black text-base shadow-lg hover:shadow-xl transition-all">
            Pick Randomly <ArrowRight size={20} />
          </Link>
        </section>

        <section className="mt-12 text-center">
          <p className="text-xs text-[#7c3aed]/40">
            Also try:{" "}
            <Link href="/who-pays-the-bill" className="text-[#7c3aed] hover:underline">Who Pays the Bill?</Link>{" · "}
            <Link href="/bill-splitter-game" className="text-[#7c3aed] hover:underline">Bill Splitter Game</Link>{" · "}
            <Link href="/spin-wheel-for-friends" className="text-[#7c3aed] hover:underline">Spin Wheel for Friends</Link>{" · "}
            <Link href="/restaurant-bill-game" className="text-[#7c3aed] hover:underline">Restaurant Bill Game</Link>{" · "}
            <Link href="/dice-decision-maker" className="text-[#7c3aed] hover:underline">Dice Decision Maker</Link>
          </p>
        </section>
      </div>
    </main>
  )
}
