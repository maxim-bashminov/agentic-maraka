import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { Suspense } from "react";
import { ClerkProvider } from "@clerk/nextjs";
import { NavLink } from "./nav-link";
import { AuthButtons } from "./auth-buttons";
import { AdminLink } from "./admin-link";
import { LogoMark } from "./logo";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "Maraka",
    description: "Maraka gives growing teams one calm place to plan, track and ship their work.",
};

const footerLinks = [
    {
        heading: "Product",
        links: [
            { href: "/", label: "Overview" },
            { href: "/get-started", label: "Get started" },
        ],
    },
    {
        heading: "Company",
        links: [
            { href: "/about", label: "About" },
            { href: "/careers", label: "Careers" },
        ],
    },
    {
        heading: "Account",
        links: [
            { href: "/sign-in", label: "Log in" },
            { href: "/sign-up", label: "Sign up" },
        ],
    },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        >
            <body className="min-h-full flex flex-col">
                <ClerkProvider
                    appearance={{
                        variables: {
                            colorPrimary: "#5b4bff",
                            borderRadius: "0.75rem",
                            fontFamily: "var(--font-geist-sans)",
                        },
                    }}
                >
                    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink/85 text-white backdrop-blur-md">
                        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
                            <Link
                                href="/"
                                className="flex items-center gap-2.5 rounded-md text-lg font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                            >
                                <LogoMark />
                                Maraka
                            </Link>
                            <nav aria-label="Main" className="flex items-center gap-1">
                                <NavLink href="/">Home</NavLink>
                                <NavLink href="/about">About</NavLink>
                                <NavLink href="/get-started">Get started</NavLink>
                                <Suspense fallback={null}>
                                    <AdminLink />
                                </Suspense>
                                <span aria-hidden className="mx-2 h-5 w-px bg-white/15" />
                                <AuthButtons />
                            </nav>
                        </div>
                    </header>
                    {children}
                    <footer className="border-t border-foreground/10">
                        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[2fr_1fr_1fr_1fr]">
                            <div>
                                <Link href="/" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
                                    <LogoMark />
                                    Maraka
                                </Link>
                                <p className="mt-3 max-w-xs text-sm text-foreground/60">
                                    One calm place to plan, track and ship your team&apos;s work.
                                </p>
                            </div>
                            {footerLinks.map((group) => (
                                <div key={group.heading}>
                                    <h2 className="text-sm font-semibold">{group.heading}</h2>
                                    <ul className="mt-3 space-y-2 text-sm">
                                        {group.links.map((link) => (
                                            <li key={link.label}>
                                                <Link href={link.href} className="text-foreground/60 transition hover:text-brand">
                                                    {link.label}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                        <div className="border-t border-foreground/10">
                            <p className="mx-auto max-w-6xl px-4 py-6 text-xs text-foreground/50 sm:px-6">
                                © 2026 Maraka. All rights reserved.
                            </p>
                        </div>
                    </footer>
                </ClerkProvider>
            </body>
        </html>
    );
}
