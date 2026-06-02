import type { Metadata } from "next"
import Link from "next/link"
import { createMetadata } from "@/lib/seo"
import JsonLd from "@/components/shared/JsonLd"
import { breadcrumbSchema, faqPageSchema } from "@/lib/structured-data"
import { ArrowRight, Sparkles, Users, Dices, Shuffle, HeartHandshake } from "lucide-react"

export const metadata: Metadata = createMetadata({
  title: "Who Pays the Bill? – WhoPay Makes It Fun",
  description: "Wondering who pays the bill? Use WhoPay's spin wheel or dice roll to randomly and fairly decide who pays. Perfect for restaurants, bars, and group dinners.",
  path: "/who-pays-the-bill",
})

const faqs = [
  {
    question: "How does WhoPay decide who pays the bill?",
    answer: "WhoPay uses a random selection algorithm to pick who pays. You can either spin a colorful wheel with everyone's names on it, or roll 3D dice for a more dramatic reveal. Both methods are completely random and fair, removing any awkwardness from the decision.",
  },
  {
    question: "Is WhoPay really fair for deciding who pays?",
    answer: "Yes. The wheel and dice outcomes are generated using cryptographically random algorithms on the server side. Every spin or roll is truly random, ensuring no one can predict or influence the result. It's the fairest way to decide who pays the bill.",
  },
  {
    question: "Can I use WhoPay at a restaurant?",
    answer: "Absolutely! WhoPay is perfect for restaurants, bars, cafes, and any group dining situation. Just add everyone's names to the wheel or use dice mode and let fate decide. It adds an element of excitement to the end of any meal.",
  },
  {
    question: "What happens if the same person gets picked multiple times?",
    answer: "That's the fun of randomness! The wheel or dice can land on the same person multiple times. Some groups use this as a 'double or nothing' rule, while others simply re-spin. WhoPay keeps track of your history so you can see who's been 'unlucky' the most.",
  },
]

const features = [
  { icon: Sparkles, title: "Multiple Game Modes", desc: "Choose from spin wheel, classic dice, double dice, lucky escape, chaos mode, elimination, and more." },
  { icon: Users, title: "Group-Friendly", desc: "Add up to 20+ friends, create groups, save history, and track who pays the most." },
  { icon: Dices, title: "3D Dice Rolls", desc: "Experience realistic 3D dice physics with multiple rolling modes for dramatic reveals." },
  { icon: Shuffle, title: "100% Random", desc: "Server-side cryptographic random selection ensures every outcome is truly fair." },
  { icon: HeartHandshake, title: "Free to Use", desc: "No hidden costs, no premium tiers. Every feature is completely free forever." },
]

export default function WhoPaysTheBillPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f5f0ff] to-white dark:from-[#0a0a1a] dark:to-[#0d0d2b]">
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Who Pays the Bill?", path: "/who-pays-the-bill" }])} />
      <JsonLd data={faqPageSchema(faqs)} />

      <div className="max-w-4xl mx-auto px-4 py-12 md:py-20">
        {/* Hero */}
        <section className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-black bg-gradient-to-r from-[#7c3aed] via-[#ec4899] to-[#ff6d00] bg-clip-text text-transparent mb-6">
            Who Pays the Bill?
          </h1>
          <p className="text-lg md:text-xl text-[#7c3aed]/70 dark:text-[#9b8ec4] max-w-2xl mx-auto leading-relaxed mb-8">
            We&apos;ve all been there — the meal is finished, the bill arrives, and suddenly everyone&apos;s looking at their phones. 
            Stop the awkward silence. WhoPay makes deciding who pays the bill fun, fair, and unforgettable.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#ec4899] text-white font-black text-base shadow-lg hover:shadow-xl transition-all"
          >
            Start Spinning <ArrowRight size={20} />
          </Link>
        </section>

        {/* Problem / Solution */}
        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6">The Universal Question: Who Should Pay?</h2>
          <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none text-[#7c3aed]/60 dark:text-[#9b8ec4] space-y-4">
            <p>
              Every group of friends, family, or colleagues faces the same dilemma at the end of a meal: who pays the bill? 
              Whether you&apos;re at a fancy restaurant, a casual lunch spot, or grabbing drinks at a bar, the question always comes up. 
              Traditional methods like &quot;eeny meeny miny moe&quot; or rock-paper-scissors feel childish. Splitting evenly isn&apos;t always fair 
              when someone ordered the steak and someone else just had a salad. And volunteering? Let&apos;s be honest — that rarely happens.
            </p>
            <p>
              WhoPay solves this problem with technology. Instead of awkward glances and mumbled suggestions, you pull out your phone, 
              load WhoPay, add the names of everyone at the table, and let the wheel decide. Or if you&apos;re feeling dramatic, roll the 
              3D dice for a more suspenseful reveal. The result is always random, always fair, and always entertaining.
            </p>
            <p>
              What makes WhoPay different from other decision-making tools is that it&apos;s built specifically for this purpose. 
              The bill-splitting wheel isn&apos;t a generic spinner app — it&apos;s designed with restaurants and group dining in mind. 
              The colorful wheel segments, the dramatic spinning animation, the triumphant (or groaning) reveal — everything 
              is crafted to make paying the bill a memorable moment rather than a dreaded one.
            </p>
          </div>
        </section>

        {/* Features Grid */}
        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-8 text-center">Why WhoPay Is the Best Way to Decide</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="p-6 rounded-2xl bg-white/70 dark:bg-[#12122a]/80 backdrop-blur-xl border border-[#7c3aed]/20 shadow-sm hover:shadow-md transition-shadow">
                <f.icon className="w-10 h-10 text-[#7c3aed] mb-4" />
                <h3 className="font-black text-sm text-[var(--foreground)] mb-2">{f.title}</h3>
                <p className="text-xs text-[#7c3aed]/60 dark:text-[#9b8ec4] leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6">How to Decide Who Pays in 3 Simple Steps</h2>
          <div className="space-y-6">
            {[
              { step: "1", title: "Add Your Friends", desc: "Enter the names of everyone at the table. You can add up to 20 people per round, edit names on the fly, and save groups for later." },
              { step: "2", title: "Choose Your Method", desc: "Pick the spin wheel for a classic casino-style experience, or go with 3D dice rolls for more variety. Each mode has unique sub-modes for extra fun." },
              { step: "3", title: "Spin or Roll!", desc: "Hit the spin button or roll the dice and watch fate decide. The result is displayed with dramatic animations, sound effects, and the option to share the outcome." },
            ].map((item, i) => (
              <div key={i} className="flex gap-4 items-start p-4 rounded-xl bg-white/50 dark:bg-[#12122a]/50 border border-[#7c3aed]/10">
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#ec4899] flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                  {item.step}
                </div>
                <div>
                  <h3 className="font-black text-sm text-[var(--foreground)]">{item.title}</h3>
                  <p className="text-xs text-[#7c3aed]/60 dark:text-[#9b8ec4] mt-1">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Game Modes */}
        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6">Game Modes for Every Group</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { title: "Classic Spin Wheel", desc: "The original. Add names, spin the wheel, and watch who it lands on. Simple, dramatic, and effective." },
              { title: "Double Dice", desc: "Two people pay? Roll dice to pick two winners. Perfect for splitting the bill in half." },
              { title: "Lucky Escape", desc: "One lucky person escapes paying. The dice picks who gets off the hook, and the rest split." },
              { title: "Chaos Mode", desc: "Unexpected rules kick in. The roll determines if everyone splits except one, or if someone pays double." },
              { title: "Elimination", desc: "Players get eliminated one by one each round. The last one standing pays the bill." },
              { title: "Troll Mode", desc: "Ultimate chaos. Custom penalties, rerolls, and extreme challenges. Not for the faint of heart." },
            ].map((mode, i) => (
              <div key={i} className="p-5 rounded-2xl bg-white/70 dark:bg-[#12122a]/80 backdrop-blur-xl border border-[#7c3aed]/20">
                <h3 className="font-black text-sm text-[var(--foreground)] mb-1">{mode.title}</h3>
                <p className="text-xs text-[#7c3aed]/60 dark:text-[#9b8ec4]">{mode.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonials */}
        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6 text-center">What People Are Saying</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { quote: "We use WhoPay every Friday night at our local pub. It's become a tradition!", author: "– Jamie, London" },
              { quote: "No more awkward 'who's paying?' moments. The wheel makes it fun.", author: "– Sarah, NYC" },
              { quote: "The dice mode is hilarious. Our group can't get enough of Chaos mode.", author: "– Alex, Melbourne" },
            ].map((t, i) => (
              <div key={i} className="p-5 rounded-2xl bg-gradient-to-br from-[#7c3aed]/5 to-[#ec4899]/5 border border-[#7c3aed]/10">
                <p className="text-sm text-[#7c3aed]/70 dark:text-[#9b8ec4] italic mb-3">&quot;{t.quote}&quot;</p>
                <p className="text-xs font-bold text-[var(--foreground)]">{t.author}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-8 text-center">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <details key={i} className="group p-5 rounded-2xl bg-white/70 dark:bg-[#12122a]/80 backdrop-blur-xl border border-[#7c3aed]/20 open:shadow-md transition-all">
                <summary className="font-bold text-sm text-[var(--foreground)] cursor-pointer list-none flex items-center justify-between">
                  {faq.question}
                  <span className="text-[#7c3aed] group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <p className="mt-3 text-xs text-[#7c3aed]/60 dark:text-[#9b8ec4] leading-relaxed">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="text-center p-10 rounded-3xl bg-gradient-to-br from-[#7c3aed]/10 to-[#ec4899]/10 border border-[#7c3aed]/20">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-4">Ready to Decide Who Pays?</h2>
          <p className="text-sm text-[#7c3aed]/60 dark:text-[#9b8ec4] max-w-xl mx-auto mb-6">
            Stop arguing and start playing. WhoPay makes deciding who pays the bill the best part of the meal.
          </p>
          <Link href="/" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#ec4899] text-white font-black text-base shadow-lg hover:shadow-xl transition-all">
            Spin the Wheel Now <ArrowRight size={20} />
          </Link>
        </section>

        {/* Internal Links */}
        <section className="mt-12 text-center">
          <p className="text-xs text-[#7c3aed]/40">
            Also try:{" "}
            <Link href="/bill-splitter-game" className="text-[#7c3aed] hover:underline">Bill Splitter Game</Link>{" · "}
            <Link href="/spin-wheel-for-friends" className="text-[#7c3aed] hover:underline">Spin Wheel for Friends</Link>{" · "}
            <Link href="/random-bill-payer" className="text-[#7c3aed] hover:underline">Random Bill Payer</Link>{" · "}
            <Link href="/restaurant-bill-game" className="text-[#7c3aed] hover:underline">Restaurant Bill Game</Link>{" · "}
            <Link href="/dice-decision-maker" className="text-[#7c3aed] hover:underline">Dice Decision Maker</Link>
          </p>
        </section>
      </div>
    </main>
  )
}
