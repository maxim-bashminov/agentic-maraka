import { isAdmin } from "@/src/auth/admin";
import { NavLink } from "./nav-link";

// Shown only to admins; everyone else doesn't see the Admin link at all.
export async function AdminLink() {
    if (!(await isAdmin())) {
        return null;
    }

    return (
        <>
            <span aria-hidden className="mx-2 h-5 w-px bg-white/15" />
            <NavLink href="/admin">Admin</NavLink>
        </>
    );
}
