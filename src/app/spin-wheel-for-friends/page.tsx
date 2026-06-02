import type { Metadata } from "next"
import Link from "next/link"
import { createMetadata } from "@/lib/seo"
import JsonLd from "@/components/shared/JsonLd"
import { breadcrumbSchema, faqPageSchema } from "@/lib/structured-data"
import { ArrowRight, Users, Heart, Share2 } from "lucide-react"

export const metadata: Metadata = createMetadata({
  title: "Spin Wheel for Friends – Random Wheel Picker for Groups",
  description: "Use WhoPay's spin wheel to randomly pick who pays among your friends. Perfect for group dinners, parties, and nights out. Fun, fair, and free.",
  path: "/spin-wheel-for-friends",
})

const faqs = [
  { question: "How does the spin wheel for friends work?", answer: "The spin wheel displays each friend's name on a colorful segment. When you tap spin, the wheel rotates with realistic physics and gradually slows down to land on one random winner. The person it lands on is the chosen payer." },
  { question: "Can I customize the wheel colors?", answer: "The wheel automatically assigns vibrant colors to each participant, making every segment distinct and easy to read. The colors are generated dynamically based on the number of participants." },
  { question: "What happens if I have too many friends for the wheel?", answer: "The wheel can handle up to 20 participants comfortably. Each segment adjusts in size based on the total number of people. For larger groups, you can run multiple rounds or use dice mode instead." },
  { question: "Is the wheel animation realistic?", answer: "Yes! The spin wheel features smooth, physics-based animation with realistic deceleration. The wheel gradually slows down, creating suspense as it approaches the final result. Sound effects add to the excitement." },
]

export default function SpinWheelForFriendsPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f5f0ff] to-white dark:from-[#0a0a1a] dark:to-[#0d0d2b]">
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Spin Wheel for Friends", path: "/spin-wheel-for-friends" }])} />
      <JsonLd data={faqPageSchema(faqs)} />

      <div className="max-w-4xl mx-auto px-4 py-12 md:py-20">
        <section className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-black bg-gradient-to-r from-[#7c3aed] via-[#ec4899] to-[#ff6d00] bg-clip-text text-transparent mb-6">
            Spin Wheel for Friends
          </h1>
          <p className="text-lg md:text-xl text-[#7c3aed]/70 dark:text-[#9b8ec4] max-w-2xl mx-auto leading-relaxed mb-8">
            The ultimate spin wheel made for groups of friends. Whether you&apos;re deciding who pays the bill, who buys the next 
            round, or just looking for a random decision maker — gather your friends and let the wheel decide.
          </p>
          <Link href="/" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#ec4899] text-white font-black text-base shadow-lg hover:shadow-xl transition-all">
            Spin the Wheel <ArrowRight size={20} />
          </Link>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6">The Best Random Wheel Picker for Groups</h2>
          <div className="text-[#7c3aed]/60 dark:text-[#9b8ec4] space-y-4 leading-relaxed">
            <p>
              Every group needs a fair way to make decisions. Who&apos;s buying the pizza? Who&apos;s doing the next round of shots? 
              Who has to sing karaoke first? The spin wheel for friends solves all of these dilemmas with a simple, colorful, 
              and entertaining spin. Just add names, hit the button, and watch fate do its thing.
            </p>
            <p>
              The WhoPay spin wheel is designed specifically for social groups. Unlike generic wheel spinner apps, ours is built 
              with friends in mind. The wheel segments are color-coded for easy reading, the animation is smooth and dramatic, 
              and the results can be shared instantly with your group. It turns a simple decision into an event.
            </p>
            <p>
              What makes our spin wheel different is the attention to detail. The wheel uses realistic physics for authentic 
              spinning motion. Sound effects build anticipation as the wheel slows down. The winning segment is highlighted 
              with a celebratory animation. Every spin feels like a mini celebration — or a moment of hilarious dread, 
              depending on who gets picked.
            </p>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6">Why Use a Spin Wheel with Friends?</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Users, title: "No Arguments", desc: "When the wheel decides, there's no room for debate. Everyone agreed to the rules before the spin." },
              { icon: Heart, title: "Builds Camaraderie", desc: "Shared suspense and laughter bring groups closer together. The wheel creates memorable moments." },
              { icon: Share2, title: "Share the Moment", desc: "Share results with your group via text, social media, or just show the screen. Everyone loves watching the spin." },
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
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-6">Perfect for Every Social Occasion</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { title: "Restaurant Dinners", desc: "The classic use case. End every meal with a spin to decide who pays the bill." },
              { title: "Bar Nights & Parties", desc: "Decide who buys the next round of drinks with a dramatic wheel spin." },
              { title: "Group Trips", desc: "From hotel upgrades to rental car drivers, let the wheel make the tough calls." },
              { title: "Game Nights", desc: "Use the wheel to pick teams, decide who goes first, or determine forfeits." },
              { title: "Office Lunches", desc: "Make team lunches more exciting with a spin wheel for the bill." },
              { title: "Family Gatherings", desc: "Settle family debates and decisions with the unbiased spin wheel." },
            ].map((item, i) => (
              <div key={i} className="p-5 rounded-2xl bg-white/50 dark:bg-[#12122a]/50 border border-[#7c3aed]/10">
                <h3 className="font-black text-sm text-[var(--foreground)] mb-1">{item.title}</h3>
                <p className="text-xs text-[#7c3aed]/60 dark:text-[#9b8ec4]">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-8 text-center">How It Works</h2>
          <div className="flex flex-col md:flex-row gap-6 items-center justify-center">
            {[
              { emoji: "👥", title: "Add Friends", desc: "Type in names one by one or add your entire group at once." },
              { emoji: "🎡", title: "Spin!", desc: "Tap the big spin button and watch the wheel do its magic." },
              { emoji: "🏆", title: "Celebrate!", desc: "The winner (or loser) is revealed with fun animations." },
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
          <h2 className="text-2xl md:text-3xl font-black text-[var(--foreground)] mb-4">Gather Your Friends</h2>
          <p className="text-sm text-[#7c3aed]/60 dark:text-[#9b8ec4] max-w-xl mx-auto mb-6">
            Get the group together and let the wheel decide. Free, fast, and fun.
          </p>
          <Link href="/" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#ec4899] text-white font-black text-base shadow-lg hover:shadow-xl transition-all">
            Spin Now <ArrowRight size={20} />
          </Link>
        </section>

        <section className="mt-12 text-center">
          <p className="text-xs text-[#7c3aed]/40">
            Also try:{" "}
            <Link href="/who-pays-the-bill" className="text-[#7c3aed] hover:underline">Who Pays the Bill?</Link>{" · "}
            <Link href="/bill-splitter-game" className="text-[#7c3aed] hover:underline">Bill Splitter Game</Link>{" · "}
            <Link href="/random-bill-payer" className="text-[#7c3aed] hover:underline">Random Bill Payer</Link>{" · "}
            <Link href="/restaurant-bill-game" className="text-[#7c3aed] hover:underline">Restaurant Bill Game</Link>{" · "}
            <Link href="/dice-decision-maker" className="text-[#7c3aed] hover:underline">Dice Decision Maker</Link>
          </p>
        </section>
      </div>
    </main>
  )
}
