import BrandMark from "@/components/BrandMark";

export default function Loader() {
  return (
    <div role="status" className="grid min-h-dvh w-full place-items-center bg-[var(--entry)] text-[var(--ink)]">
      <div className="flex flex-col items-center gap-4">
        <BrandMark size={44} className="motion-safe:animate-pulse" />
        <p className="text-sm font-medium">Opening your board…</p>
        <p className="text-sm text-[var(--muted)]">I’m getting ready. You said casual, so I wore a grid.</p>
      </div>
    </div>
  );
}
