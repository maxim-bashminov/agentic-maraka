import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { clerkClient, type User } from "@clerk/nextjs/server";
import { isAdmin } from "@/src/auth/admin";

export const metadata: Metadata = {
    title: "Admin · Maraka",
};

const PAGE_SIZE = 20;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });
const dateTimeFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

const providerNames: Record<string, string> = {
    google: "Google",
    github: "GitHub",
    apple: "Apple",
    microsoft: "Microsoft",
    facebook: "Facebook",
};

function displayName(user: User) {
    const name = [user.firstName, user.lastName].filter(Boolean).join(" ");
    return name || user.username || "—";
}

function primaryEmail(user: User) {
    const primary = user.emailAddresses.find((address) => address.id === user.primaryEmailAddressId);
    return (primary ?? user.emailAddresses[0])?.emailAddress ?? "—";
}

function signInMethods(user: User) {
    const methods = user.externalAccounts.map((account) => {
        const provider = account.provider.replace(/^oauth_/, "");
        return providerNames[provider] ?? provider;
    });
    if (user.passwordEnabled) {
        methods.unshift("Password");
    }
    if (methods.length === 0 && user.emailAddresses.length > 0) {
        methods.push("Email code");
    }
    return methods;
}

function firstParam(value: string | string[] | undefined) {
    return Array.isArray(value) ? value[0] : value;
}

async function loadUsers(query: string, page: number) {
    const client = await clerkClient();
    const weekAgo = Date.now() - WEEK_MS;
    const [list, total, newThisWeek, activeThisWeek] = await Promise.all([
        client.users.getUserList({
            query: query || undefined,
            limit: PAGE_SIZE,
            offset: (page - 1) * PAGE_SIZE,
            orderBy: "-created_at",
        }),
        client.users.getCount(),
        client.users.getUserList({ createdAtAfter: weekAgo, limit: 1 }),
        client.users.getUserList({ lastActiveAtAfter: weekAgo, limit: 1 }),
    ]);
    return { list, total, newThisWeek, activeThisWeek };
}

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
    return (
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6">
            <p className="text-sm font-semibold text-brand">Admin</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">Users</h1>
            <p className="mt-2 text-foreground/60">Everyone who has signed up for Maraka.</p>
            <Suspense fallback={<DashboardSkeleton />}>
                <Dashboard searchParams={searchParams} />
            </Suspense>
        </main>
    );
}

async function Dashboard({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
    if (!(await isAdmin())) {
        redirect("/");
    }

    const params = await searchParams;
    const query = firstParam(params.q)?.trim() ?? "";
    const page = Math.max(1, Number.parseInt(firstParam(params.page) ?? "1", 10) || 1);

    const { list, total, newThisWeek, activeThisWeek } = await loadUsers(query, page);

    const pageCount = Math.max(1, Math.ceil(list.totalCount / PAGE_SIZE));
    const pageHref = (target: number) => {
        const next = new URLSearchParams();
        if (query) {
            next.set("q", query);
        }
        if (target > 1) {
            next.set("page", String(target));
        }
        const search = next.toString();
        return search ? `/admin?${search}` : "/admin";
    };

    const stats = [
        { label: "Total users", value: total },
        { label: "New in the last 7 days", value: newThisWeek.totalCount },
        { label: "Active in the last 7 days", value: activeThisWeek.totalCount },
    ];

    return (
        <>
            <dl className="mt-8 grid gap-4 sm:grid-cols-3">
                {stats.map((stat) => (
                    <div key={stat.label} className="rounded-2xl border border-foreground/10 p-5">
                        <dt className="text-sm text-foreground/50">{stat.label}</dt>
                        <dd className="mt-2 text-3xl font-bold tracking-tight text-brand">{stat.value.toLocaleString("en-US")}</dd>
                    </div>
                ))}
            </dl>

            <form action="/admin" className="mt-10 flex gap-2">
                <label htmlFor="user-search" className="sr-only">Search users</label>
                <input
                    id="user-search"
                    name="q"
                    type="search"
                    defaultValue={query}
                    placeholder="Search by name or email"
                    className="w-full max-w-sm rounded-full border border-foreground/15 bg-background px-4 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
                <button
                    type="submit"
                    className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-hover"
                >
                    Search
                </button>
                {query && (
                    <Link href="/admin" className="self-center px-2 text-sm text-foreground/60 hover:text-foreground">
                        Clear
                    </Link>
                )}
            </form>

            <div className="mt-6 overflow-x-auto rounded-2xl border border-foreground/10">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-foreground/10 bg-foreground/[0.03] text-foreground/50">
                        <tr>
                            <th scope="col" className="px-4 py-3 font-medium">User</th>
                            <th scope="col" className="px-4 py-3 font-medium">Sign-in method</th>
                            <th scope="col" className="px-4 py-3 font-medium">Joined</th>
                            <th scope="col" className="px-4 py-3 font-medium">Last sign-in</th>
                            <th scope="col" className="px-4 py-3 font-medium">Activated</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-foreground/10">
                        {list.data.map((user) => (
                            <tr key={user.id} className="transition hover:bg-foreground/[0.02]">
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-3">
                                        {/* eslint-disable-next-line @next/next/no-img-element -- avatar from Clerk's CDN */}
                                        <img src={user.imageUrl} alt="" className="size-8 shrink-0 rounded-full bg-foreground/10" />
                                        <div className="min-w-0">
                                            <p className="truncate font-medium">
                                                {displayName(user)}
                                                {user.banned && (
                                                    <span className="ml-2 rounded-full bg-red-500/10 px-2 py-0.5 text-xs text-red-600">Banned</span>
                                                )}
                                            </p>
                                            <p className="truncate text-foreground/50">{primaryEmail(user)}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-4 py-3 text-foreground/70">{signInMethods(user).join(", ") || "—"}</td>
                                <td className="px-4 py-3 whitespace-nowrap text-foreground/70">{dateFormat.format(user.createdAt)}</td>
                                <td className="px-4 py-3 whitespace-nowrap text-foreground/70">
                                    {user.lastSignInAt ? dateTimeFormat.format(user.lastSignInAt) : "Never"}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                    {typeof user.privateMetadata.activatedAt === "string" ? (
                                        <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-600">
                                            Paid · {dateFormat.format(new Date(user.privateMetadata.activatedAt))}
                                        </span>
                                    ) : (
                                        <span className="text-foreground/40">Not yet</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {list.data.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-4 py-12 text-center text-foreground/50">
                                    {query ? `No users match “${query}”.` : "No users yet."}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <nav aria-label="Pages" className="mt-4 flex items-center justify-between text-sm text-foreground/60">
                <span>
                    {list.totalCount.toLocaleString("en-US")} {list.totalCount === 1 ? "user" : "users"}
                    {query ? " found" : ""} · page {Math.min(page, pageCount)} of {pageCount}
                </span>
                <div className="flex gap-2">
                    {page > 1 && (
                        <Link href={pageHref(page - 1)} className="rounded-full border border-foreground/15 px-4 py-1.5 hover:border-brand/40 hover:text-brand">
                            Previous
                        </Link>
                    )}
                    {page < pageCount && (
                        <Link href={pageHref(page + 1)} className="rounded-full border border-foreground/15 px-4 py-1.5 hover:border-brand/40 hover:text-brand">
                            Next
                        </Link>
                    )}
                </div>
            </nav>
        </>
    );
}

function DashboardSkeleton() {
    return (
        <div aria-busy className="mt-8 animate-pulse">
            <div className="grid gap-4 sm:grid-cols-3">
                {[0, 1, 2].map((index) => (
                    <div key={index} className="h-24 rounded-2xl bg-foreground/5" />
                ))}
            </div>
            <div className="mt-10 h-10 max-w-sm rounded-full bg-foreground/5" />
            <div className="mt-6 h-72 rounded-2xl bg-foreground/5" />
        </div>
    );
}
