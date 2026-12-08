import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";

export const metadata: Metadata = {
    title: "Sign up · Maraka",
};

export default function SignUpPage() {
    return (
        <main className="flex flex-1 items-center justify-center bg-foreground/[0.03] px-4 py-16">
            <SignUp />
        </main>
    );
}
