import Link from "next/link";

export function AppNavigation() {
  return (
    <header className="border-b border-zinc-200 bg-white">
      <nav
        aria-label="Navegación principal"
        className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-5 py-4"
      >
        <Link href="/" className="font-semibold text-zinc-950">
          Brasaland
          <span className="ml-2 font-normal text-zinc-600">
            Talent Pipeline
          </span>
        </Link>
        <div className="flex items-center gap-5 text-sm">
          <Link href="/" className="text-zinc-700 hover:text-zinc-950">
            Candidaturas
          </Link>
          <Link
            href="/candidates/new"
            className="font-medium text-zinc-950 hover:underline"
          >
            Nueva candidatura
          </Link>
        </div>
      </nav>
    </header>
  );
}
