import Link from "next/link";

import { JOB_TWO_PUBLIC } from "@/lib/brand";
import { bakeSaleHref } from "@/lib/discovery";

export function BakeSaleLink({ className }: { className: string }) {
  const href = bakeSaleHref(JOB_TWO_PUBLIC);
  if (!href) return null;
  return (
    <Link href={href} className={className}>
      Bake Sale
    </Link>
  );
}
