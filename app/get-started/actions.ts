"use server";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { ACTIVATION_CURRENCY, ACTIVATION_FEE_CENTS } from "@/src/billing/activation";
import { stripe } from "@/src/billing/stripe";

type BillingAddress = {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
};

type Result = { clientSecret: string } | { error: string };

function text(value: unknown, max = 200) {
    return typeof value === "string" ? value.trim().slice(0, max) : "";
}

// Creates the $1 activation charge for the signed-in user and returns the secret
// the browser needs to confirm it with Stripe. Card details never reach this server.
export async function createActivationPayment(input: { name: unknown; address: unknown }): Promise<Result> {
    const { userId } = await auth();
    if (!userId) {
        return { error: "Please sign in first." };
    }

    const name = text(input.name);
    if (!name) {
        return { error: "Please enter your name." };
    }
    const raw = (typeof input.address === "object" && input.address !== null ? input.address : {}) as Record<string, unknown>;
    const address: BillingAddress = {
        line1: text(raw.line1),
        line2: text(raw.line2) || undefined,
        city: text(raw.city),
        state: text(raw.state),
        postal_code: text(raw.postal_code, 20),
        country: text(raw.country, 2),
    };
    if (!address.line1 || !address.country) {
        return { error: "Please enter your billing address." };
    }

    const clerk = await clerkClient();
    const user = await clerk.users.getUser(userId);
    if (user.privateMetadata.activatedAt) {
        return { error: "Your account is already active." };
    }

    let customerId = typeof user.privateMetadata.stripeCustomerId === "string"
        ? user.privateMetadata.stripeCustomerId
        : undefined;
    const email = user.emailAddresses.find((entry) => entry.id === user.primaryEmailAddressId)?.emailAddress;

    if (customerId) {
        await stripe().customers.update(customerId, { name, address });
    } else {
        const customer = await stripe().customers.create({
            name,
            email,
            address,
            metadata: { clerkUserId: userId },
        });
        customerId = customer.id;
        await clerk.users.updateUserMetadata(userId, { privateMetadata: { stripeCustomerId: customerId } });
    }

    const intent = await stripe().paymentIntents.create({
        amount: ACTIVATION_FEE_CENTS,
        currency: ACTIVATION_CURRENCY,
        customer: customerId,
        // Keep the card on file for future billing.
        setup_future_usage: "off_session",
        automatic_payment_methods: { enabled: true },
        description: "Maraka activation fee",
        metadata: { clerkUserId: userId, purpose: "activation" },
    });

    if (!intent.client_secret) {
        return { error: "Couldn't start the payment. Please try again." };
    }
    return { clientSecret: intent.client_secret };
}
