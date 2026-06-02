import type { Metadata } from "next"
import Link from "next/link"
import { createMetadata } from "@/lib/seo"
import JsonLd from "@/components/shared/JsonLd"
import { breadcrumbSchema, faqPageSchema } from "@/lib/structured-data"
import { ArrowRight, Utensils, PartyPopper, Drama } from "lucide-react"

export const metadata: Metadata = createMetadata({
  title: "Restaurant Bill Game – Fun Bill Roulette for Dining Out",
  description: "Turn restaurant bill splitting into a game. WhoPay's bill roulette randomly picks who pays when dining out. Perfect for restaurants, bars, and cafes.",
  path: "/restaurant-bill-game",
})

const faqs = [
  { question: "What is a restaurant bill game?", answer: "A restaurant bill game is a fun activity at the end of a meal where a random method — like a spin wheel or dice roll — determines who pays the bill. Instead of awkwardly splitting or arguing, everyone agrees to let chance decide." },
  { question: "Can I use WhoPay at any restaurant?", answer: "Absolutely! WhoPay works perfectly at any restaurant, cafe, bar, or food establishment. Just pull out your phone, add the names of everyone at the table, and spin the wheel or roll the dice." },
  { question: "Is the restaurant bill game appropriate for formal dining?", answer: "While it depends on the setting, many groups find that the game adds a lighthearted end to formal meals too. You can be as discreet or as celebratory as you want with the reveal." },
  { question: "Can I save my restaurant bill game history?", answer: "Yes! If you create an account, WhoPay saves your spin history. You can track who has paid the most times at your regular restaurant outings." },
]

export default function RestaurantBillGamePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f5f0ff] to-white dark:from-[#0a0a1a] dark:to-[#0d0d2b]">
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Restaurant Bill Game", path: "/restaurant-bill-game" }])} />
      <JsonLd data={faqPageSchema(faqs)} />

      <div className="max-w-4xl mx-auto px-4 py-12 md:py-20">
        <section className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-black bg-gradient-to-r from-[#7c3aed] via-[#ec4899] to-[#ff6d00] bg-clip-text text-transparent mb-6">
            Restaurant Bill Game
          </h1>
          <p className="text-lg md:text-xl text-[#7c3aed]/70 dark:text-[#9b8ec4] max-w-2xl mx-auto leading-relaxed mb-8">
            The meal is done. The bill is coming. Instead of the awkward pause, turn it into a game. WhoPay&apos;s bill roulette 
            makes deciding who pays at restaurants the most anticipated moment of the night.
          </p>
          <Link href="/" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#ec4899] text-white font-black text-base shadow-lg hover:shadow-xl transition-all">
            Play Bill Roulette <ArrowRight size={20} />
          </Link>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6">Dinner and a Show</h2>
          <div className="text-[#7c3aed]/60 dark:text-[#9b8ec4] space-y-4 leading-relaxed">
            <p>
              You&apos;ve had the appetizers, the main course, maybe a dessert or two. The conversation has been flowing, the 
              drinks have been poured, and everyone&apos;s had a great time. Then the bill arrives, and suddenly the energy 
              shifts. Who&apos;s going to pick it up? The restaurant bill game transforms this moment from awkward to awesome.
            </p>
            <p>
              WhoPay&apos;s bill roulette is designed specifically for the restaurant experience. The spin wheel mimics the 
              excitement of a casino game show. The dice modes add variety for groups who dine together regularly and 
              want to keep things fresh. Every mode is designed to build anticipation and deliver a satisfying reveal 
              that gets the whole table cheering (or groaning).
            </p>
            <p>
              What sets the WhoPay restaurant bill game apart is its social focus. The results are displayed prominently 
              on your phone screen, easy to pass around the table. The animations and sound effects create a shared 
              experience. You can even save your history to track who&apos;s been picking up the tab most often — perfect 
              for regular dining groups.
            </p>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6">Why Restaurants Love WhoPay</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: PartyPopper, title: "Creates Excitement", desc: "Groups that use WhoPay end their meal on a high note. The spin becomes part of the dining experience." },
              { icon: Drama, title: "Builds Suspense", desc: "The slow-motion wheel and dice rolls create genuine anticipation. Everyone watches eagerly." },
              { icon: Utensils, title: "Perfect Ending", desc: "Instead of a quiet checkout, end your meal with laughter, cheers, and a memorable moment." },
            ].map((f, i) => (
              <div key={i} className="p-5 rounded-2xl bg-white/70 dark:bg-[#12122a]/80 backdrop-blur-xl border border-[#7c3aed]/20 text-center">
                <f.icon className="w-8 h-8 text-[#7c3aed] mx-auto mb-3" />
                <h3 className="font-black text-sm text-[var(--foreground)] mb-2">{f.title}</h3>
                <p className="text-xs text-[#7c3aed]/60 dark:text-[#9b8ec4]">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6">Bill Roulette Game Modes</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { title: "Classic Bill Roulette", desc: "The original. Add names, spin, and one person pays. Simple and effective." },
              { title: "Double or Nothing", desc: "Two people get selected. They can either split or play again to determine who pays the full bill." },
              { title: "Escape the Bill", desc: "One lucky person is exempted from paying. The bill gets split among the rest." },
              { title: "Chaos Bill Roulette", desc: "Wild card rules apply. Some people may pay double, others may be exempt. Anything can happen." },
              { title: "Elimination Roulette", desc: "Players are eliminated one by one. The last survivor pays the entire bill." },
              { title: "Troll Mode", desc: "For regular dining groups who want extreme stakes. Custom penalties and challenges." },
            ].map((mode, i) => (
              <div key={i} className="p-5 rounded-2xl bg-white/50 dark:bg-[#12122a]/50 border border-[#7c3aed]/10">
                <h3 className="font-black text-sm text-[var(--foreground)] mb-1">{mode.title}</h3>
                <p className="text-xs text-[#7c3aed]/60 dark:text-[#9b8ec4]">{mode.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-8 text-center">How to Play the Restaurant Bill Game</h2>
          <div className="flex flex-col md:flex-row gap-6 items-center justify-center">
            {[
              { emoji: "🍽️", title: "Finish Your Meal", desc: "Enjoy dinner with your group. When the bill comes, pull out WhoPay." },
              { emoji: "👥", title: "Add Your Table", desc: "Enter everyone's name. The wheel automatically colors each segment." },
              { emoji: "🎡", title: "Spin & Pay", desc: "Tap to spin. Watch the wheel decide. The unlucky (or lucky) winner pays!" },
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
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-4">Make Every Dinner a Game</h2>
          <p className="text-sm text-[#7c3aed]/60 dark:text-[#9b8ec4] max-w-xl mx-auto mb-6">
            Turn the end of every meal into a celebration with WhoPay bill roulette.
          </p>
          <Link href="/" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#ec4899] text-white font-black text-base shadow-lg hover:shadow-xl transition-all">
            Start the Game <ArrowRight size={20} />
          </Link>
        </section>

        <section className="mt-12 text-center">
          <p className="text-xs text-[#7c3aed]/40">
            Also try:{" "}
            <Link href="/who-pays-the-bill" className="text-[#7c3aed] hover:underline">Who Pays the Bill?</Link>{" · "}
            <Link href="/bill-splitter-game" className="text-[#7c3aed] hover:underline">Bill Splitter Game</Link>{" · "}
            <Link href="/spin-wheel-for-friends" className="text-[#7c3aed] hover:underline">Spin Wheel for Friends</Link>{" · "}
            <Link href="/random-bill-payer" className="text-[#7c3aed] hover:underline">Random Bill Payer</Link>{" · "}
            <Link href="/dice-decision-maker" className="text-[#7c3aed] hover:underline">Dice Decision Maker</Link>
          </p>
        </section>
      </div>
    </main>
  )
}
