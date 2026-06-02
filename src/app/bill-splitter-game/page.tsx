import type { Metadata } from "next"
import Link from "next/link"
import { createMetadata } from "@/lib/seo"
import JsonLd from "@/components/shared/JsonLd"
import { breadcrumbSchema, faqPageSchema } from "@/lib/structured-data"
import { ArrowRight } from "lucide-react"

export const metadata: Metadata = createMetadata({
  title: "Bill Splitter Game – Fun Way to Split Bills with Friends",
  description: "Turn boring bill splitting into a game. WhoPay's bill splitter game lets you spin a wheel or roll dice to decide who pays. Free, fair, and hilarious.",
  path: "/bill-splitter-game",
})

const faqs = [
  { question: "What is a bill splitter game?", answer: "A bill splitter game is a fun alternative to simply dividing a restaurant bill evenly. Instead of calculating per-person shares, you use a game of chance — like a spin wheel or dice roll — to randomly select who pays. It turns the chore of bill-splitting into an entertaining group activity." },
  { question: "Is WhoPay better than a regular bill splitter calculator?", answer: "It depends on what you're looking for. If you want exact per-person splits, a calculator is better. But if you want to add fun and excitement to the process, WhoPay is the clear winner. The spin wheel and dice modes turn paying the bill into a memorable experience." },
  { question: "Can I use WhoPay for non-restaurant bill splitting?", answer: "Absolutely! Use it for splitting group gifts, deciding who buys the next round of drinks, choosing who picks up the takeout order, or any situation where someone needs to step up and pay." },
  { question: "Does WhoPay track who pays the most?", answer: "Yes! If you create an account, WhoPay saves your spin and dice history. You can see exactly how many times each person has been selected to pay, making it easy to track who's been 'unlucky' the most." },
]

const modes = [
  { emoji: "🎡", title: "Spin Wheel", desc: "Classic wheel of fortune style. Add names, spin, and let fate decide." },
  { emoji: "🎲", title: "Classic Dice", desc: "Roll two dice — the sum picks the payer. Simple and suspenseful." },
  { emoji: "🎲🎲", title: "Double Dice", desc: "Two people get chosen. Perfect for splitting the bill in half." },
  { emoji: "🍀", title: "Lucky Escape", desc: "One person escapes paying. The unlucky rest split the bill." },
  { emoji: "💀", title: "Elimination", desc: "Players are eliminated one by one until one payer remains." },
  { emoji: "😈", title: "Chaos Mode", desc: "Unexpected rules, double pays, and wild outcomes." },
]

export default function BillSplitterGamePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f5f0ff] to-white dark:from-[#0a0a1a] dark:to-[#0d0d2b]">
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Bill Splitter Game", path: "/bill-splitter-game" }])} />
      <JsonLd data={faqPageSchema(faqs)} />

      <div className="max-w-4xl mx-auto px-4 py-12 md:py-20">
        <section className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-black bg-gradient-to-r from-[#7c3aed] via-[#ec4899] to-[#ff6d00] bg-clip-text text-transparent mb-6">
            Bill Splitter Game
          </h1>
          <p className="text-lg md:text-xl text-[#7c3aed]/70 dark:text-[#9b8ec4] max-w-2xl mx-auto leading-relaxed mb-8">
            Tired of calculating who owes what? Turn bill splitting into a game. WhoPay transforms the boring end-of-meal 
            math into an exciting spin wheel or dice showdown. No calculators. No spreadsheets. Just pure fun.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#ec4899] text-white font-black text-base shadow-lg hover:shadow-xl transition-all"
          >
            Play Now <ArrowRight size={20} />
          </Link>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6">What Is a Bill Splitter Game?</h2>
          <div className="text-[#7c3aed]/60 dark:text-[#9b8ec4] space-y-4 leading-relaxed">
            <p>
              A bill splitter game is exactly what it sounds like — a game that decides how a bill gets split. Instead of pulling out 
              calculators and dividing by the number of people, you use an element of chance to randomly select who pays. 
              It&apos;s the perfect solution for groups who want to avoid the awkwardness of bill-splitting math and instead enjoy a 
              shared moment of suspense and laughter.
            </p>
            <p>
              WhoPay takes this concept and runs with it. We offer not just one but six different game modes for deciding who pays. 
              Whether you prefer the classic spin wheel experience, the tactical tension of dice rolls, or the chaotic fun of 
              elimination mode, there&apos;s a way to play that fits your group&apos;s personality.
            </p>
            <p>
              The beauty of a bill splitter game is that it removes all the friction from the end of a meal. No one feels 
              unfairly singled out because the decision was made by random chance. Everyone agreed to the rules before the 
              spin or roll. And best of all, it creates a shared story — &quot;Remember when the wheel landed on Sarah three times in a row?&quot;
            </p>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-8 text-center">Game Modes</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {modes.map((mode, i) => (
              <div key={i} className="p-5 rounded-2xl bg-white/70 dark:bg-[#12122a]/80 backdrop-blur-xl border border-[#7c3aed]/20 text-center">
                <div className="text-3xl mb-3">{mode.emoji}</div>
                <h3 className="font-black text-sm text-[var(--foreground)] mb-1">{mode.title}</h3>
                <p className="text-xs text-[#7c3aed]/60 dark:text-[#9b8ec4]">{mode.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6">Why Play a Bill Splitter Game?</h2>
          <div className="grid md:grid-cols-2 gap-6 text-sm text-[#7c3aed]/60 dark:text-[#9b8ec4]">
            <div className="p-5 rounded-2xl bg-white/50 dark:bg-[#12122a]/50 border border-[#7c3aed]/10">
              <h3 className="font-black text-[var(--foreground)] mb-2">Eliminates Awkwardness</h3>
              <p>No more &quot;I&apos;ll get it&quot; / &quot;No, I insist&quot; back-and-forth. The wheel decides, end of story.</p>
            </div>
            <div className="p-5 rounded-2xl bg-white/50 dark:bg-[#12122a]/50 border border-[#7c3aed]/10">
              <h3 className="font-black text-[var(--foreground)] mb-2">Creates Memories</h3>
              <p>Spinning the wheel or rolling dice becomes a shared experience that your group will talk about.</p>
            </div>
            <div className="p-5 rounded-2xl bg-white/50 dark:bg-[#12122a]/50 border border-[#7c3aed]/10">
              <h3 className="font-black text-[var(--foreground)] mb-2">Fair for Everyone</h3>
              <p>Server-side random selection means no one can cheat or influence the outcome. Pure chance.</p>
            </div>
            <div className="p-5 rounded-2xl bg-white/50 dark:bg-[#12122a]/50 border border-[#7c3aed]/10">
              <h3 className="font-black text-[var(--foreground)] mb-2">Completely Free</h3>
              <p>Every feature, every mode, every spin — all free. No premium unlocks, no hidden fees.</p>
            </div>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6">How to Play</h2>
          <ol className="space-y-4 text-[#7c3aed]/60 dark:text-[#9b8ec4]">
            {[
              "Open WhoPay on your phone or computer. No account required to start playing.",
              "Add the names of everyone sharing the bill. You can add up to 20 participants.",
              "Choose your game mode — spin wheel, dice, double dice, lucky escape, elimination, or chaos.",
              "Hit the button and let fate decide. Watch the dramatic animation as the result is revealed.",
              "The chosen person pays. Share the result, save your history, or spin again for the next round.",
            ].map((step, i) => (
              <li key={i} className="flex gap-3 items-start">
                <span className="w-7 h-7 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#ec4899] flex items-center justify-center text-white font-black text-xs flex-shrink-0">{i + 1}</span>
                <span className="pt-1">{step}</span>
              </li>
            ))}
          </ol>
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
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-4">Stop Splitting, Start Playing</h2>
          <p className="text-sm text-[#7c3aed]/60 dark:text-[#9b8ec4] max-w-xl mx-auto mb-6">
            Turn every meal into a game. The bill splitter game that makes paying fun.
          </p>
          <Link href="/" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#ec4899] text-white font-black text-base shadow-lg hover:shadow-xl transition-all">
            Play the Bill Splitter Game <ArrowRight size={20} />
          </Link>
        </section>

        <section className="mt-12 text-center">
          <p className="text-xs text-[#7c3aed]/40">
            Also try:{" "}
            <Link href="/who-pays-the-bill" className="text-[#7c3aed] hover:underline">Who Pays the Bill?</Link>{" · "}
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
