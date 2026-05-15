"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/card-finder", label: "Card Finder" },
  { href: "/my-wallet", label: "My Wallet" },
  { href: "/benefits", label: "Benefits" },
  { href: "/optimize", label: "Optimize" },
  { href: "/travel-hacks", label: "Travel Hacks" },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <nav className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center gap-1 h-14">
          <Link href="/" className="font-bold text-lg mr-6 text-slate-900 dark:text-white">
            💳 CC Optimizer
          </Link>
          <div className="flex gap-1 overflow-x-auto">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                  pathname === link.href
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
