import { PrintBakeSheet } from "@/components/print-bake-sheet";
import { HOME_PRINT, JOB_TWO_PUBLIC } from "@/lib/brand";
import { visibleBakeSheets } from "@/lib/bake-print";

export function BakePrint({ kitId }: { kitId: string }) {
  const sheets = visibleBakeSheets(kitId, JOB_TWO_PUBLIC);
  if (sheets.length === 0) return null;

  return (
    <section className="no-print mx-auto w-full max-w-3xl px-4 pb-4" aria-labelledby="bake-print">
      <div className="rounded-[1.6rem] bg-card p-5 ring-1 ring-border">
        <h2 id="bake-print" className="text-sm font-extrabold uppercase">
          Print
        </h2>
        <p className="mt-2 text-lg font-semibold leading-7">{HOME_PRINT}</p>
        {sheets.map((sheet) => (
          <div key={sheet.href} className="mt-5">
            <h3 className="font-sans text-sm font-extrabold uppercase">{sheet.heading}</h3>
            <p className="mt-1 font-semibold">{sheet.line}</p>
            <div className="mt-4">
              <PrintBakeSheet href={sheet.href} label={sheet.label} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
