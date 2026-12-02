
export const wrap = "page-wrap";
export const btn =
  "inline-flex min-h-11 items-center justify-center border px-5 py-2.5 text-[0.95rem] font-semibold transition-colors";
export const btnPrimary = `${btn} primary-action border-accent bg-accent text-on-accent hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60`;
export const btnQuiet = `${btn} border-line hover:border-accent hover:text-accent`;
export const field =
  "w-full border border-line bg-surface px-4 py-3 text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none";

export function LoadingState({ label = "Loading" }) {
  return (
    <div role="status" className="mt-10 flex items-center gap-3 text-sm text-muted">
      <span aria-hidden="true" className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-line border-t-accent motion-reduce:animate-none" />
      <span>{label}<span className="loading-dots" aria-hidden="true">...</span></span>
      <span className="sr-only">Please wait</span>
    </div>
  );
}

export function Reveal({ children, className = "" }) {
  return <div className={`reveal-motion ${className}`}>{children}</div>;
}

export function Section({ id, title, children }) {
  return (
    <section id={id} className={`${wrap} page-section`}>
      <Reveal>
      <h2 className="section-heading mb-10 text-[clamp(1.8rem,4vw,2.6rem)] font-bold leading-tight tracking-[-0.04em] md:mb-14">
          {title}
        </h2>
      </Reveal>
      {children}
    </section>
  );
}

export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";
