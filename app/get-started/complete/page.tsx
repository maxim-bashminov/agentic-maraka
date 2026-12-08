import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { ACTIVATION_FEE_LABEL } from "@/src/billing/activation";
import { stripe } from "@/src/billing/stripe";

export const metadata: Metadata = {
    title: "You're all set · Maraka",
};

export default function CompletePage({ searchParams }: PageProps<"/get-started/complete">) {
    return (
        <main className="flex flex-1 items-center justify-center bg-foreground/[0.03] px-4 py-16">
            <div className="w-full max-w-md rounded-3xl border border-foreground/10 bg-background p-10 text-center shadow-xl shadow-black/5">
                <Suspense fallback={<div aria-busy className="h-48 animate-pulse rounded-2xl bg-foreground/5" />}>
                    <Result searchParams={searchParams} />
                </Suspense>
            </div>
        </main>
    );
}

// Confirms the payment with Stripe directly, never trusting the URL alone,
// before marking the account as active.
async function Result({ searchParams }: Pick<PageProps<"/get-started/complete">, "searchParams">) {
    const { userId } = await auth();
    if (!userId) {
        redirect("/sign-in");
    }

    const params = await searchParams;
    const intentId = typeof params.payment_intent === "string" ? params.payment_intent : "";
    if (!intentId.startsWith("pi_")) {
        redirect("/get-started");
    }

    const intent = await stripe().paymentIntents.retrieve(intentId);
    if (intent.metadata.clerkUserId !== userId || intent.metadata.purpose !== "activation") {
        redirect("/get-started");
    }

    if (intent.status === "processing") {
        return (
            <>
                <h1 className="text-2xl font-bold tracking-tight">Payment processing</h1>
                <p className="mt-2 text-foreground/60">Your bank is still confirming the payment. Refresh this page in a minute.</p>
            </>
        );
    }

    if (intent.status !== "succeeded") {
        return (
            <>
                <h1 className="text-2xl font-bold tracking-tight">Payment didn&apos;t go through</h1>
                <p className="mt-2 text-foreground/60">You haven&apos;t been charged. Please try again with another card.</p>
                <Link href="/get-started" className="mt-6 inline-block rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-hover">
                    Try again
                </Link>
            </>
        );
    }

    const clerk = await clerkClient();
    await clerk.users.updateUserMetadata(userId, {
        privateMetadata: {
            activatedAt: new Date(intent.created * 1000).toISOString(),
            activationPaymentIntentId: intent.id,
        },
    });

    return (
        <>
            <span aria-hidden className="mx-auto grid size-14 place-items-center rounded-full bg-brand text-2xl text-white shadow-lg shadow-brand/30">
                ✓
            </span>
            <h1 className="mt-6 text-2xl font-bold tracking-tight">You&apos;re all set</h1>
            <p className="mt-2 text-foreground/60">
                We charged {ACTIVATION_FEE_LABEL} and your Maraka account is active. A receipt is on its way to your email.
            </p>
            <Link href="/" className="mt-8 inline-block rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-hover">
                Go to the homepage
            </Link>
        </>
    );
}
