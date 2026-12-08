"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { loadStripe, type Appearance } from "@stripe/stripe-js";
import { AddressElement, Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { ACTIVATION_CURRENCY, ACTIVATION_FEE_CENTS, ACTIVATION_FEE_LABEL } from "@/src/billing/activation";
import { createActivationPayment } from "./actions";

// Stripe.js loads once per page, from Stripe's own servers, as their security rules require.
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "");

const appearance: Appearance = {
    theme: "stripe",
    variables: {
        colorPrimary: "#5b4bff",
        borderRadius: "12px",
        fontFamily: "Geist, Arial, Helvetica, sans-serif",
        spacingUnit: "4px",
    },
};

export function ActivationForm({ defaultName }: { defaultName: string }) {
    return (
        <Elements
            stripe={stripePromise}
            options={{
                mode: "payment",
                amount: ACTIVATION_FEE_CENTS,
                currency: ACTIVATION_CURRENCY,
                setupFutureUsage: "off_session",
                appearance,
            }}
        >
            <CheckoutForm defaultName={defaultName} />
        </Elements>
    );
}

function CheckoutForm({ defaultName }: { defaultName: string }) {
    const stripe = useStripe();
    const elements = useElements();
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!stripe || !elements) {
            return;
        }
        setError(null);
        setSubmitting(true);

        try {
            // Check every field (name, address, card) before anything is charged.
            const { error: fieldError } = await elements.submit();
            if (fieldError) {
                setError(fieldError.message ?? "Please check your details.");
                return;
            }

            const billing = await elements.getElement(AddressElement)?.getValue();
            if (!billing?.complete) {
                setError("Please enter your name and billing address.");
                return;
            }

            const result = await createActivationPayment({
                name: billing.value.name,
                address: billing.value.address,
            });
            if ("error" in result) {
                setError(result.error);
                return;
            }

            const { error: paymentError, paymentIntent } = await stripe.confirmPayment({
                elements,
                clientSecret: result.clientSecret,
                confirmParams: {
                    // Used only when the bank needs an extra check, such as 3-D Secure.
                    return_url: `${window.location.origin}/get-started/complete`,
                },
                redirect: "if_required",
            });
            if (paymentError) {
                setError(paymentError.message ?? "Your card couldn't be charged.");
                return;
            }
            router.push(`/get-started/complete?payment_intent=${encodeURIComponent(paymentIntent.id)}`);
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            <fieldset>
                <legend className="text-sm font-semibold">Name and billing address</legend>
                <div className="mt-3">
                    <AddressElement options={{ mode: "billing", defaultValues: { name: defaultName } }} />
                </div>
            </fieldset>

            <fieldset>
                <legend className="text-sm font-semibold">Card</legend>
                <div className="mt-3">
                    <PaymentElement options={{ layout: "tabs" }} />
                </div>
            </fieldset>

            {error && (
                <p role="alert" className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600">
                    {error}
                </p>
            )}

            <button
                type="submit"
                disabled={!stripe || submitting}
                className="w-full rounded-full bg-brand px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand/30 transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
                {submitting ? "Processing…" : `Pay ${ACTIVATION_FEE_LABEL} and activate`}
            </button>
            <p className="text-center text-xs text-foreground/50">
                One-time, non-refundable activation fee. Payments are processed securely by Stripe;
                your card details never touch Maraka&apos;s servers.
            </p>
        </form>
    );
}
