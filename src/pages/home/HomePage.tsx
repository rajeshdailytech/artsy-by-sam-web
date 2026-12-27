export function HomePage() {
  return (
    <main className="min-h-screen bg-ink text-paper">
      <section className="mx-auto flex min-h-screen max-w-7xl flex-col justify-between px-6 py-8 md:px-12">
        <header className="flex items-center justify-between">
          <a className="font-display text-xl tracking-[0.18em]" href="/" aria-label="Artsy By Sam home">
            ARTSY BY SAM
          </a>
          <span className="text-xs uppercase tracking-[0.25em] text-paper/60">Photography & films</span>
        </header>
        <div className="max-w-4xl py-24">
          <p className="mb-6 text-xs uppercase tracking-[0.35em] text-accent">Stories in stillness</p>
          <h1 className="font-display text-6xl leading-[0.98] md:text-8xl">
            Every frame
            <br />
            tells a story.
          </h1>
          <p className="mt-8 max-w-lg text-base leading-8 text-paper/65 md:text-lg">
            Honest moments. Beautifully observed. A growing collection of people, places, and
            memories worth keeping.
          </p>
        </div>
        <footer className="flex items-center justify-between border-t border-paper/15 pt-5 text-xs text-paper/45">
          <span>© {new Date().getFullYear()} Artsy By Sam</span>
          <span>Made to remember.</span>
        </footer>
      </section>
    </main>
  )
}
