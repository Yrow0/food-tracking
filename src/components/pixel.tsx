import { useMemo } from "react"
import { toPaths, type Sprite } from "@/lib/sprites"
import { cn } from "@/lib/utils"

/** `size` est un multiple de 12 pour garder des pixels nets. */
export function Pixel({ name, size, className }: { name: Sprite; size: number; className?: string }) {
  const paths = useMemo(() => toPaths(name), [name])
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true" className={cn("block shrink-0", className)}>
      {paths.map(([fill, d]) => <path key={fill} fill={fill} d={d} />)}
    </svg>
  )
}

export function Gauge({ value, max, label = "Articles dans le panier", cells = 16, fill = "bg-(--grass)" }: { value: number; max: number; label?: string; cells?: number; fill?: string }) {
  const n = Math.min(max, cells), on = value >= max ? n : Math.min(n - 1, Math.round((value / max) * n)) || (value ? 1 : 0)
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(value, max)} className="px frame flex gap-1 bg-card p-2">
      {Array.from({ length: n }, (_, i) => <i key={i} className={cn("h-4 flex-1", i < on ? fill : "bg-muted")} />)}
    </div>
  )
}

const STALL: Sprite[] = ["broccoli", "carrot", "tomato", "lemon", "leaf", "cheese"]
/** Ciel, collines et cagette du marché. */
export function Hero({ title, small }: { title: string; small?: boolean }) {
  if (small) return (
    <div className="border-b-8 border-(--awning) bg-sky">
      <div className="mx-auto max-w-[1000px] px-4 pt-3 pb-3.5"><h1 className="title-pop font-pixel text-[32px] leading-none font-normal"><a href="#accueil">{title}</a></h1></div>
    </div>
  )
  return (
    <div className="relative overflow-hidden bg-sky text-sky-ink">
      <svg viewBox="0 0 160 26" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-28 w-full lg:h-36">
        <path fill="var(--sun)" d="M70 4h8v1h2v2h1v6h-1v2h-2v1h-8v-1h-2v-2h-1V7h1V5h2z" />
        <path fill="var(--cloud)" d="M10 5h12v-2h10v2h8v3H10zM92 4h8v-2h12v2h6v3H92z" />
        <path fill="var(--hill)" d="M0 17h14v-2h16v-2h20v2h18v2h16v-3h24v-2h18v3h16v2h18v9H0z" />
        <path fill="var(--grass)" d="M0 21h160v5H0z" />
      </svg>
      <div aria-hidden="true" className="awning relative h-6 lg:h-8" />
      <div className="relative mx-auto flex max-w-[1000px] items-end gap-3 px-4 pt-3 lg:gap-8 lg:pt-5">
        <h1 className="title-pop flex-1 self-center font-pixel text-[clamp(38px,9.5vw,72px)] leading-[0.88] font-normal text-balance">{title}</h1>
        <div className="shrink-0" aria-hidden="true">
          <div className="flex justify-center">
            {STALL.map((s, i) => <Pixel key={s} name={s} size={60} className={cn("-mx-1 -mb-1 max-lg:size-12", i > 3 && "max-sm:hidden")} />)}
          </div>
          <div className="relative flex h-10 flex-col gap-1 lg:h-14">
            <i className="flex-1 bg-[#b9773f] shadow-[inset_0_-4px_0_#96592a]" /><i className="flex-1 bg-[#b9773f] shadow-[inset_0_-4px_0_#96592a]" />
            <i className="absolute inset-y-0 left-2 w-3 bg-[#7f4a22]" /><i className="absolute inset-y-0 right-2 w-3 bg-[#7f4a22]" />
          </div>
        </div>
      </div>
    </div>
  )
}
