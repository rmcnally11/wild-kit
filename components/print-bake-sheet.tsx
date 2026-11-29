export function PrintBakeSheet({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className="tap no-print inline-flex h-14 items-center justify-center rounded-2xl bg-raspberry px-6 text-lg font-extrabold text-ink"
    >
      {label}
    </a>
  );
}
