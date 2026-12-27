import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-ink px-6 text-paper">
      <div className="text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-accent">404 · Not found</p>
        <h1 className="mt-5 font-display text-5xl">This frame is missing.</h1>
        <Link className="mt-8 inline-block underline underline-offset-4" to="/">
          Return home
        </Link>
      </div>
    </main>
  )
}
