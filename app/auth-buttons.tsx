"use client";

import Link from "next/link";
import { UserButton, useAuth } from "@clerk/nextjs";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

export function AuthButtons() {
    const { isLoaded, isSignedIn } = useAuth();

    if (!isLoaded) {
        // Reserve the space so the header doesn't jump once Clerk loads.
        return <div aria-hidden className="h-9 w-40" />;
    }

    if (isSignedIn) {
        return (
            <div className="grid size-9 place-items-center">
                <UserButton />
            </div>
        );
    }

    return (
        <div className="flex items-center gap-2">
            <Link
                href="/sign-in"
                className={`rounded-full px-3 py-1.5 text-sm font-medium text-white/70 transition hover:text-white ${focusRing}`}
            >
                Log in
            </Link>
            <Link
                href="/sign-up"
                className={`rounded-full bg-brand px-4 py-1.5 text-sm font-medium text-white shadow-lg shadow-brand/30 transition hover:bg-brand-hover ${focusRing}`}
            >
                Sign up
            </Link>
        </div>
    );
}
