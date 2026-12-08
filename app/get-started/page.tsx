import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { currentUser } from "@clerk/nextjs/server";
import { ACTIVATION_FEE_LABEL } from "@/src/billing/activation";
import { isStripeConfigured } from "@/src/billing/stripe";
import { ActivationForm } from "./activation-form";

export const metadata: Metadata = {
    title: "Get started · Maraka",
};

const included = [
    "Unlimited projects and boards",
    "Live progress tracking for your whole team",
    "Insights on deadlines and workload",
];

export default function GetStartedPage() {
    return (
        <main className="flex-1 bg-foreground/[0.03]">
            <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[2fr_3fr]">
                <section>
                    <p className="text-sm font-semibold text-brand">Get started</p>
                    <h1 className="mt-2 text-4xl font-bold tracking-tight">Activate your Maraka account</h1>
                    <p className="mt-4 leading-relaxed text-foreground/60">
                        A one-time {ACTIVATION_FEE_LABEL} activation fee sets up your team&apos;s workspace.
                        Your card stays on file securely with Stripe for future billing.
                    </p>
                    <ul className="mt-8 space-y-3">
                        {included.map((item) => (
                            <li key={item} className="flex items-center gap-3 text-sm">
                                <span aria-hidden className="grid size-5 place-items-center rounded-full bg-brand-soft text-brand">
                                    ✓
                                </span>
                                {item}
                            </li>
                        ))}
                    </ul>
                    <div className="mt-8 flex items-baseline justify-between rounded-2xl border border-foreground/10 bg-background px-6 py-5">
                        <span className="text-sm text-foreground/60">Due today</span>
                        <span className="text-3xl font-bold tracking-tight">{ACTIVATION_FEE_LABEL}</span>
                    </div>
                </section>

                <section className="rounded-3xl border border-foreground/10 bg-background p-6 shadow-xl shadow-black/5 sm:p-10">
                    <Suspense fallback={<div aria-busy className="h-96 animate-pulse rounded-2xl bg-foreground/5" />}>
                        <Checkout />
                    </Suspense>
                </section>
            </div>
        </main>
    );
}

async function Checkout() {
    const user = await currentUser();
    if (!user) {
        redirect("/sign-up?redirect_url=/get-started");
    }

    if (user.privateMetadata.activatedAt) {
        return (
            <div className="py-10 text-center">
                <h2 className="text-2xl font-bold tracking-tight">Your account is already active</h2>
                <p className="mt-2 text-foreground/60">There&apos;s nothing more to pay.</p>
                <Link href="/" className="mt-6 inline-block rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-hover">
                    Go to the homepage
                </Link>
            </div>
        );
    }

    if (!isStripeConfigured()) {
        return (
            <div className="py-10 text-center">
                <h2 className="text-2xl font-bold tracking-tight">Payments aren&apos;t set up yet</h2>
                <p className="mt-2 text-foreground/60">
                    Add STRIPE_SECRET_KEY and NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY to .env, then restart the dev server.
                </p>
            </div>
        );
    }

    const name = [user.firstName, user.lastName].filter(Boolean).join(" ");
    return <ActivationForm defaultName={name} />;
}
