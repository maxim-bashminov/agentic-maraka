// Maraka's mark: two overlapping rounded bars forming an "M"-like shape.
export function LogoMark({ className = "size-7" }: { className?: string }) {
    return (
        <svg viewBox="0 0 28 28" aria-hidden className={className}>
            <rect width="28" height="28" rx="8" className="fill-brand" />
            <path
                d="M8 19V9.5a1.5 1.5 0 0 1 2.7-.9L14 13l3.3-4.4a1.5 1.5 0 0 1 2.7.9V19"
                fill="none"
                stroke="white"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
