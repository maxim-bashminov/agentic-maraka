import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
    title: "About · Maraka",
    description: "Why Maraka exists, what we value, and the people building it.",
};

// Placeholder figures and names: replace with real ones before launch.
const stats = [
    { value: "2021", label: "Founded" },
    { value: "1,200+", label: "Teams on Maraka" },
    { value: "30", label: "Countries" },
    { value: "99.99%", label: "Uptime last year" },
];

const values = [
    {
        title: "Keep it simple",
        body: "If a feature needs a manual, we haven't finished designing it.",
    },
    {
        title: "Earn trust daily",
        body: "Our customers run their work on us, so reliability comes before novelty.",
    },
    {
        title: "Own the outcome",
        body: "We judge our work by the problems it solves, not the tickets it closes.",
    },
    {
        title: "Stay curious",
        body: "We ask why twice, listen to customers first, and change our minds when the facts do.",
    },
];

const leaders = [
    { name: "Maxim Bashminov", role: "Co-founder & CEO" },
    { name: "Sam Okafor", role: "Co-founder & CTO" },
    { name: "Jordan Lee", role: "VP of Product" },
    { name: "Priya Natarajan", role: "VP of Customer Success" },
];

// One brand-friendly color per leader's initials circle.
const avatarColors = ["bg-brand", "bg-sky-500", "bg-emerald-500", "bg-amber-500"];

function initials(name: string) {
    return name
        .split(" ")
        .map((part) => part[0])
        .join("");
}

export default function AboutPage() {
    return (
        <main className="flex-1">
            <section className="hero-glow relative overflow-hidden text-white">
                <div aria-hidden className="hero-grid absolute inset-0" />
                <div className="relative mx-auto max-w-6xl px-4 pt-20 pb-24 sm:px-6 sm:pt-28">
                    <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/70">
                        <span className="size-1.5 rounded-full bg-brand" />
                        About Maraka
                    </p>
                    <h1 className="mt-6 max-w-4xl text-5xl font-bold tracking-tight text-balance sm:text-6xl">
                        Software that gets out of the way so teams can do{" "}
                        <span className="bg-gradient-to-r from-[#a99fff] to-[#7dd3fc] bg-clip-text text-transparent">
                            their best work.
                        </span>
                    </h1>
                    <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/65">
                        Maraka gives growing teams one calm place to plan, track and ship their work,
                        without the setup, sprawl or busywork of traditional tools.
                    </p>
                </div>
            </section>

            <section className="relative mx-auto -mt-12 max-w-6xl px-4 sm:px-6">
                <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {stats.map((stat) => (
                        <div key={stat.label} className="rounded-2xl border border-foreground/10 bg-background px-6 py-8 shadow-xl shadow-black/5">
                            <dd className="text-4xl font-bold tracking-tight text-brand">{stat.value}</dd>
                            <dt className="mt-2 text-sm text-foreground/60">{stat.label}</dt>
                        </div>
                    ))}
                </dl>
            </section>

            <section className="mx-auto grid max-w-6xl gap-10 px-4 py-24 sm:px-6 md:grid-cols-[1fr_2fr]">
                <div>
                    <p className="text-sm font-semibold text-brand">Why we exist</p>
                    <h2 className="mt-2 text-3xl font-bold tracking-tight">Our story</h2>
                </div>
                <div className="space-y-5 text-lg leading-relaxed text-foreground/70">
                    <p>
                        Maraka started with a frustration we kept hearing from friends at small
                        companies: the tools meant to keep work organised had become work of their
                        own. Hours went into configuring boards, chasing updates and reconciling
                        three versions of the same plan.
                    </p>
                    <p>
                        We set out to build the opposite: a product that works on day one, stays
                        fast as a team grows, and shows everyone what matters without a status
                        meeting. Today, teams in dozens of countries use Maraka to run their
                        week.
                    </p>
                    <p>
                        We&apos;re still a small company, and we like it that way. Every person here
                        talks to customers, and every release starts with something they told us.
                    </p>
                </div>
            </section>

            <section className="bg-foreground/[0.03]">
                <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
                    <p className="text-sm font-semibold text-brand">How we work</p>
                    <h2 className="mt-2 text-3xl font-bold tracking-tight">What we value</h2>
                    <div className="mt-12 grid gap-4 sm:grid-cols-2">
                        {values.map((value, index) => (
                            <div
                                key={value.title}
                                className="rounded-2xl border border-foreground/10 bg-background p-8 transition hover:-translate-y-1 hover:border-brand/40 hover:shadow-xl hover:shadow-brand/10"
                            >
                                <span className="font-mono text-sm font-semibold text-brand">0{index + 1}</span>
                                <h3 className="mt-3 text-lg font-semibold">{value.title}</h3>
                                <p className="mt-2 leading-relaxed text-foreground/60">{value.body}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
                <p className="text-sm font-semibold text-brand">The team</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight">Leadership</h2>
                <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {leaders.map((leader, index) => (
                        <li key={leader.name} className="rounded-2xl border border-foreground/10 p-6 text-center">
                            <span
                                aria-hidden
                                className={`mx-auto grid size-16 place-items-center rounded-full text-lg font-bold text-white ${avatarColors[index % avatarColors.length]}`}
                            >
                                {initials(leader.name)}
                            </span>
                            <p className="mt-4 font-semibold">{leader.name}</p>
                            <p className="mt-1 text-sm text-foreground/50">{leader.role}</p>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
                <div className="hero-glow relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-3xl px-8 py-14 text-white sm:flex-row sm:items-center sm:px-12">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">Want to build with us?</h2>
                        <p className="mt-2 text-white/65">
                            We&apos;re hiring across engineering, design and customer success.
                        </p>
                    </div>
                    <Link
                        href="/careers"
                        className="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand/30 transition hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    >
                        See open roles
                    </Link>
                </div>
            </section>
        </main>
    );
}
