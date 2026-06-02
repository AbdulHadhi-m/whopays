import type { Metadata } from "next"
import Link from "next/link"
import { createMetadata } from "@/lib/seo"
import JsonLd from "@/components/shared/JsonLd"
import { breadcrumbSchema, faqPageSchema } from "@/lib/structured-data"
import { ArrowRight, Dice1, Dice2, Dice3, Dice4, Dice5, Dice6 } from "lucide-react"

export const metadata: Metadata = createMetadata({
  title: "Dice Decision Maker – Random Dice Chooser for Groups",
  description: "Need a dice decision maker? WhoPay's 3D dice roller randomly decides who pays the bill. Multiple dice modes including double dice, lucky escape, and elimination.",
  path: "/dice-decision-maker",
})

const faqs = [
  { question: "How does the dice decision maker work?", answer: "The dice decision maker rolls virtual 3D dice with realistic physics. The sum of the dice determines which participant is selected. For example, with 6 people, a roll of 1-6 maps directly to each person. Different modes offer different selection rules." },
  { question: "Is the dice roll truly random?", answer: "Yes. The dice outcomes are generated server-side using cryptographically secure random number generation. The 3D dice animation is purely visual — the actual result is determined before the animation plays, ensuring fairness." },
  { question: "What dice modes are available?", answer: "WhoPay offers 6 dice modes: Classic Dice (one payer), Double Dice (two payers), Lucky Escape (one escapes), Chaos Dice (random rules), Elimination (last one pays), and Troll Mode (extreme challenges)." },
  { question: "Can I see the dice physics in action?", answer: "Absolutely! The 3D dice feature realistic physics with proper momentum, collision, and bouncing. The dice tumble and settle naturally before revealing the final result. It's a visually satisfying experience." },
]

const diceIcons = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6]

export default function DiceDecisionMakerPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f5f0ff] to-white dark:from-[#0a0a1a] dark:to-[#0d0d2b]">
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Dice Decision Maker", path: "/dice-decision-maker" }])} />
      <JsonLd data={faqPageSchema(faqs)} />

      <div className="max-w-4xl mx-auto px-4 py-12 md:py-20">
        <section className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-black bg-gradient-to-r from-[#7c3aed] via-[#ec4899] to-[#ff6d00] bg-clip-text text-transparent mb-6">
            Dice Decision Maker
          </h1>
          <p className="text-lg md:text-xl text-[#7c3aed]/70 dark:text-[#9b8ec4] max-w-2xl mx-auto leading-relaxed mb-8">
            Not every decision needs a wheel. Sometimes you need the satisfying tumbling, bouncing, and settling of 3D dice. 
            WhoPay&apos;s dice decision maker brings the casino floor to your dinner table with realistic dice physics and 
            multiple game modes.
          </p>
          <Link href="/" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#ec4899] text-white font-black text-base shadow-lg hover:shadow-xl transition-all">
            Roll the Dice <ArrowRight size={20} />
          </Link>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6">More Than Just Dice</h2>
          <div className="text-[#7c3aed]/60 dark:text-[#9b8ec4] space-y-4 leading-relaxed">
            <p>
              Dice have been used for decision-making for thousands of years. From ancient civilizations to modern board games, 
              the simple act of rolling dice brings an element of chance and excitement to any decision. WhoPay modernizes 
              this ancient tradition with 3D graphics, realistic physics, and social features designed for groups.
            </p>
            <p>
              The dice decision maker is perfect for groups who want something different from the spin wheel. The act of 
              rolling dice feels more tactical, more deliberate. Each roll builds anticipation as the dice tumble across 
              the screen, bounce off the walls, and gradually settle on a result. The visual experience is deeply satisfying.
            </p>
            <p>
              But WhoPay doesn&apos;t stop at simple dice rolls. We&apos;ve created six distinct dice modes, each with unique rules 
              and strategies. Double Dice for splitting bills in half. Lucky Escape for giving one person a break. Elimination 
              for escalating tension. Chaos Mode for when you want the unexpected. And Troll Mode for groups that love extreme 
              stakes. Every mode uses the same fair, server-side random selection.
            </p>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6">Dice Modes Explained</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { dice: "⚀⚁", title: "Classic Dice", desc: "Roll two dice. The sum determines the payer. Simple, fast, and fair. The original dice decision maker experience." },
              { dice: "⚂⚃", title: "Double Dice", desc: "Two dice, two winners. The bill gets split between the two selected people. Half each." },
              { dice: "⚄⚅", title: "Lucky Escape", desc: "The dice selects one person to escape. The remaining players split the bill. One lucky winner." },
              { dice: "⚀⚅", title: "Chaos Dice", desc: "Crazy rules activate. The total determines whether someone pays double, everyone splits, or wild outcomes." },
              { dice: "⚁⚂", title: "Elimination", desc: "Players are eliminated one roll at a time. The last survivor pays the full bill. High stakes." },
              { dice: "⚃⚅", title: "Troll Mode", desc: "For veteran groups. Custom penalties, reroll challenges, and extreme consequences. Not for beginners." },
            ].map((mode, i) => (
              <div key={i} className="p-5 rounded-2xl bg-white/70 dark:bg-[#12122a]/80 backdrop-blur-xl border border-[#7c3aed]/20">
                <div className="text-2xl mb-2">{mode.dice}</div>
                <h3 className="font-black text-sm text-[var(--foreground)] mb-1">{mode.title}</h3>
                <p className="text-xs text-[#7c3aed]/60 dark:text-[#9b8ec4]">{mode.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6">Why Choose the Dice Decision Maker?</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Dice1, title: "Realistic Physics", desc: "3D dice with proper momentum, bouncing, and settling. Feels like real dice." },
              { icon: Dice2, title: "Multiple Modes", desc: "Six unique dice modes keep the game fresh. Never the same experience twice." },
              { icon: Dice3, title: "Visual Satisfaction", desc: "The tumbling animation builds anticipation. The final result is deeply satisfying." },
            ].map((f, i) => {
              const Icon = diceIcons[i % 6]
              return (
                <div key={i} className="p-5 rounded-2xl bg-white/70 dark:bg-[#12122a]/80 backdrop-blur-xl border border-[#7c3aed]/20 text-center">
                  <Icon className="w-8 h-8 text-[#7c3aed] mx-auto mb-3" />
                  <h3 className="font-black text-sm text-[var(--foreground)] mb-2">{f.title}</h3>
                  <p className="text-xs text-[#7c3aed]/60 dark:text-[#9b8ec4]">{f.desc}</p>
                </div>
              )
            })}
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-8 text-center">How to Use the Dice Decision Maker</h2>
          <div className="flex flex-col md:flex-row gap-6 items-center justify-center">
            {[
              { emoji: "👥", title: "1. Add Players", desc: "Enter the names of everyone participating in the decision." },
              { emoji: "🎲", title: "2. Pick a Mode", desc: "Choose from Classic, Double, Lucky Escape, Chaos, Elimination, or Troll." },
              { emoji: "✨", title: "3. Roll!", desc: "Tap to roll and watch the 3D dice tumble to reveal the result." },
            ].map((step, i) => (
              <div key={i} className="flex-1 p-6 rounded-2xl bg-white/70 dark:bg-[#12122a]/80 backdrop-blur-xl border border-[#7c3aed]/20 text-center">
                <div className="text-4xl mb-3">{step.emoji}</div>
                <h3 className="font-black text-sm text-[var(--foreground)] mb-1">{step.title}</h3>
                <p className="text-xs text-[#7c3aed]/60 dark:text-[#9b8ec4]">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6">Perfect For</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              "Board game nights where dice are already on theme",
              "Sports bars where dice match the gaming atmosphere",
              "Casino nights and gambling-themed parties",
              "Dungeons & Dragons groups deciding real-world bills",
              "Poker nights where the loser buys the next round",
              "Any group tired of the same old spin wheel",
            ].map((use, i) => (
              <div key={i} className="p-4 rounded-2xl bg-white/50 dark:bg-[#12122a]/50 border border-[#7c3aed]/10 text-xs text-[#7c3aed]/60 dark:text-[#9b8ec4]">
                • {use}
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
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-4">Roll the Dice on Fun</h2>
          <p className="text-sm text-[#7c3aed]/60 dark:text-[#9b8ec4] max-w-xl mx-auto mb-6">
            Give the wheel a break. The dice decision maker brings a new level of excitement to deciding who pays.
          </p>
          <Link href="/" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#ec4899] text-white font-black text-base shadow-lg hover:shadow-xl transition-all">
            Roll Now <ArrowRight size={20} />
          </Link>
        </section>

        <section className="mt-12 text-center">
          <p className="text-xs text-[#7c3aed]/40">
            Also try:{" "}
            <Link href="/who-pays-the-bill" className="text-[#7c3aed] hover:underline">Who Pays the Bill?</Link>{" · "}
            <Link href="/bill-splitter-game" className="text-[#7c3aed] hover:underline">Bill Splitter Game</Link>{" · "}
            <Link href="/spin-wheel-for-friends" className="text-[#7c3aed] hover:underline">Spin Wheel for Friends</Link>{" · "}
            <Link href="/random-bill-payer" className="text-[#7c3aed] hover:underline">Random Bill Payer</Link>{" · "}
            <Link href="/restaurant-bill-game" className="text-[#7c3aed] hover:underline">Restaurant Bill Game</Link>
          </p>
        </section>
      </div>
    </main>
  )
}
