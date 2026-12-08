import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";

export const metadata: Metadata = {
    title: "Maraka · Plan, track and ship work in one calm place",
    description: "Maraka gives growing teams one place to plan, track and ship their work.",
};

// Placeholder customer names: replace with real ones (and logos) before launch.
const customers = ["Northwind", "Bluepeak", "Halcyon", "Ferro Labs", "Openfield", "Quillstack"];

function Icon({ children }: { children: ReactNode }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="size-5"
        >
            {children}
        </svg>
    );
}

const products = [
    {
        name: "Plan",
        body: "Turn goals into projects and projects into weeks, with priorities everyone can see.",
        icon: <Icon><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></Icon>,
    },
    {
        name: "Track",
        body: "Live progress for every project, updated by the work itself instead of status meetings.",
        icon: <Icon><path d="M3 12h4l3-8 4 16 3-8h4" /></Icon>,
    },
    {
        name: "Ship",
        body: "Hand-offs, reviews and releases in one flow, so nothing waits in someone's inbox.",
        icon: <Icon><path d="M5 12l5 5L20 7" /></Icon>,
    },
    {
        name: "Insights",
        body: "Spot slipping deadlines and overloaded teammates early, while there's still time to act.",
        icon: <Icon><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></Icon>,
    },
];

const steps = [
    { title: "Sign up in minutes", body: "No setup project, no consultants. Invite your team and start." },
    { title: "Bring your work in", body: "Import from spreadsheets and the tools you already use." },
    { title: "Run your week", body: "One view of what matters today, for every person on the team." },
];

// Keep these in step with the figures on the About page.
const stats = [
    { value: "1,200+", label: "Teams on Maraka" },
    { value: "30", label: "Countries" },
    { value: "99.99%", label: "Uptime last year" },
];

// Rows for the product preview in the hero. Purely decorative.
const previewColumns = [
    {
        title: "Planned",
        cards: [
            { label: "Q3 pricing page", tag: "Marketing", width: "w-3/4" },
            { label: "Onboarding emails", tag: "Growth", width: "w-2/3" },
        ],
    },
    {
        title: "In progress",
        cards: [
            { label: "Mobile check-in", tag: "Product", width: "w-4/5" },
            { label: "Billing migration", tag: "Platform", width: "w-1/2" },
            { label: "Help center refresh", tag: "Support", width: "w-3/5" },
        ],
    },
    {
        title: "Shipped",
        cards: [
            { label: "Team calendars", tag: "Product", width: "w-full" },
        ],
    },
];

const primaryButton = "rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand/30 transition hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

function ProductPreview() {
    return (
        <div aria-hidden className="mx-auto mt-16 max-w-5xl rounded-2xl border border-white/10 bg-white/5 p-2 shadow-2xl shadow-brand/20 backdrop-blur">
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#11111d]">
                <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
                    <span className="size-2.5 rounded-full bg-white/15" />
                    <span className="size-2.5 rounded-full bg-white/15" />
                    <span className="size-2.5 rounded-full bg-white/15" />
                    <span className="ml-4 text-xs text-white/40">Maraka · This week</span>
                </div>
                <div className="grid gap-4 p-4 text-left sm:grid-cols-3">
                    {previewColumns.map((column) => (
                        <div key={column.title} className="rounded-lg bg-white/[0.03] p-3">
                            <p className="text-xs font-medium text-white/50">
                                {column.title} · {column.cards.length}
                            </p>
                            <div className="mt-3 space-y-2">
                                {column.cards.map((card) => (
                                    <div key={card.label} className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
                                        <p className="text-sm text-white/85">{card.label}</p>
                                        <div className="mt-3 flex items-center justify-between">
                                            <span className="rounded-full bg-brand/20 px-2 py-0.5 text-[10px] font-medium text-[#b9b2ff]">
                                                {card.tag}
                                            </span>
                                            <span className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
                                                <span className={`block h-full rounded-full bg-brand ${card.width}`} />
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default function Home() {
    return (
        <main className="flex-1">
            <section className="hero-glow relative overflow-hidden text-white">
                <div aria-hidden className="hero-grid absolute inset-0" />
                <div className="relative mx-auto max-w-6xl px-4 pt-20 pb-20 text-center sm:px-6 sm:pt-28">
                    <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/70">
                        <span className="size-1.5 rounded-full bg-brand" />
                        Work management for growing teams
                    </p>
                    <h1 className="mx-auto mt-6 max-w-4xl text-5xl font-bold tracking-tight text-balance sm:text-7xl">
                        Plan, track and ship your work in{" "}
                        <span className="bg-gradient-to-r from-[#a99fff] to-[#7dd3fc] bg-clip-text text-transparent">
                            one calm place.
                        </span>
                    </h1>
                    <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/65">
                        Maraka replaces scattered boards, docs and status meetings with a single view
                        of what your team is doing and what comes next.
                    </p>
                    <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                        <Link href="/get-started" className={primaryButton}>
                            Get started
                        </Link>
                        <Link
                            href="/about"
                            className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                        >
                            About Maraka
                        </Link>
                    </div>
                    <ProductPreview />
                </div>
            </section>

            <section className="border-b border-foreground/10">
                <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
                    <p className="text-center text-sm font-medium text-foreground/50">
                        Trusted by more than 1,200 teams, from five-person startups to global companies
                    </p>
                    <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-12 gap-y-4">
                        {customers.map((customer) => (
                            <li key={customer} className="text-xl font-bold tracking-tight text-foreground/30 transition hover:text-foreground/60">
                                {customer}
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
                <p className="text-sm font-semibold text-brand">The platform</p>
                <h2 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
                    Everything your team needs, nothing it doesn&apos;t
                </h2>
                <p className="mt-4 max-w-2xl leading-relaxed text-foreground/60">
                    Four parts that work together out of the box.
                </p>
                <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {products.map((product) => (
                        <div
                            key={product.name}
                            className="group rounded-2xl border border-foreground/10 p-6 transition hover:-translate-y-1 hover:border-brand/40 hover:shadow-xl hover:shadow-brand/10"
                        >
                            <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white">
                                {product.icon}
                            </span>
                            <h3 className="mt-5 font-semibold">{product.name}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-foreground/60">{product.body}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="bg-foreground/[0.03]">
                <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
                    <p className="text-sm font-semibold text-brand">Getting started</p>
                    <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Up and running the same day</h2>
                    <ol className="mt-12 grid gap-8 md:grid-cols-3">
                        {steps.map((step, index) => (
                            <li key={step.title} className="relative">
                                <span className="grid size-10 place-items-center rounded-full bg-brand text-sm font-bold text-white shadow-lg shadow-brand/30">
                                    {index + 1}
                                </span>
                                <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                                <p className="mt-2 leading-relaxed text-foreground/60">{step.body}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
                <dl className="grid gap-4 sm:grid-cols-3">
                    {stats.map((stat) => (
                        <div key={stat.label} className="rounded-2xl border border-foreground/10 px-6 py-10 text-center">
                            <dd className="text-5xl font-bold tracking-tight text-brand">{stat.value}</dd>
                            <dt className="mt-2 text-sm text-foreground/60">{stat.label}</dt>
                        </div>
                    ))}
                </dl>
            </section>

            <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
                <div className="hero-glow relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-3xl px-8 py-14 text-white sm:flex-row sm:items-center sm:px-12">
                    <div className="relative">
                        <h2 className="text-3xl font-bold tracking-tight">See Maraka with your own work</h2>
                        <p className="mt-2 text-white/65">
                            Activate your team&apos;s workspace for a one-time $1 fee.
                        </p>
                    </div>
                    <Link href="/get-started" className={`relative ${primaryButton}`}>
                        Get started for $1
                    </Link>
                </div>
            </section>
        </main>
    );
}
