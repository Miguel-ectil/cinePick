"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Descobrir" },
  { href: "/explorar", label: "Explorar" },
  { href: "/minha-lista", label: "Minha lista" },
  { href: "/historico", label: "Histórico" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-ink/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:px-6">
        <Link
          href="/"
          className="font-display text-2xl tracking-wider text-white"
        >
          CINE<span className="text-accent">PICK</span>
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-1">
          {links.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-md px-2 py-2 text-[13px] font-medium sm:px-3 sm:text-sm transition-colors ${
                  active ? "text-white" : "text-zinc-400 hover:text-white"
                }`}
              >
                {label}
                <span
                  className={`absolute inset-x-2 -bottom-px sm:inset-x-3 h-0.5 origin-left rounded bg-accent transition-transform duration-300 ${
                    active ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
