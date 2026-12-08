import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";

export const metadata: Metadata = {
    title: "Log in · Maraka",
};

export default function SignInPage() {
    return (
        <main className="flex flex-1 items-center justify-center bg-foreground/[0.03] px-4 py-16">
            <SignIn />
        </main>
    );
}
