import "server-only";
import { currentUser } from "@clerk/nextjs/server";

// Emails allowed into /admin, set as a comma-separated list in ADMIN_EMAILS.
function adminEmails() {
    return (process.env.ADMIN_EMAILS ?? "")
        .split(",")
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean);
}

export async function isAdmin() {
    const allowed = adminEmails();
    if (allowed.length === 0) {
        return false;
    }

    const user = await currentUser();
    if (!user) {
        return false;
    }

    // Only verified addresses count, so nobody can claim an admin email they don't own.
    return user.emailAddresses.some(
        (address) => address.verification?.status === "verified"
            && allowed.includes(address.emailAddress.toLowerCase()),
    );
}
