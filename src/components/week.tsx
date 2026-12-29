import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, PlusIcon, WandSparklesIcon } from "lucide-react"
import { Pixel } from "@/components/pixel"
import { Button } from "@/components/ui/button"
import { Stepper } from "@/components/stepper"
import { TINTS } from "@/components/recipes"
import { capital, CATS, num } from "@/lib/food"
import { dayAt, frDate, iso, MEALS, persons, setPersons, toShop, useStore, view, weekDay, WEEKS_BACK, type ShopSource } from "@/lib/store"
import { mealMacro } from "@/lib/menu"
import { kcalText } from "@/lib/nutrition"
import { dishSprite } from "@/lib/sprites"
import { cn } from "@/lib/utils"

const tint = (cat?: string) => TINTS[Math.max(0, CATS.indexOf(cat ?? ""))]

export function Slot({ slot, label, onOpen }: { slot: string; label: string; onOpen: () => void }) {
  const p = view("plan").get(slot)
  const r = view("recipes").get(p?.recipeId ?? ""), name = r?.name ?? p?.name ?? ""
  const base = "pxx flex min-h-16 min-w-0 px-3 py-2.5 text-left leading-tight outline-none"
  if (!p) return (
    <button className={cn(base, "items-center justify-between gap-1 bg-muted/60 text-muted-foreground hover:bg-accent")} onClick={onOpen}>
      <span className="text-[13px]">{label}</span><span className="flex items-center"><PlusIcon className="size-5" /><span className="sr-only">Choisir</span></span>
    </button>
  )
  return (
    <button className={cn(base, "items-center gap-2 bg-card font-medium hover:bg-accent")} onClick={onOpen}>
      <span className={cn("pxx grid size-11 shrink-0 place-items-center", tint(r?.cat))}><Pixel name={p.recipeId ? dishSprite(name) : "crate"} size={36} /></span>
      <span className="flex min-w-0 flex-1 flex-col">
      <span className="text-[13px] font-normal text-muted-foreground">{label}{num(p.servings) > 1 ? `, ${num(p.servings)} p.` : ""}</span>
      <span className="wrap-break-word">{name}</span>
      </span>
      {p.listed && <span className="shrink-0 text-leaf"><CheckIcon className="size-4" /><span className="sr-only">Déjà aux courses</span></span>}
    </button>
  )
}

export function Week({ off, day, onDay, onOff, onSlot, onShop, onQuiz }: { off: number; day: number | null; onDay: (n: number) => void; onOff: (n: number) => void; onSlot: (s: string) => void; onShop: (s: ShopSource[]) => void; onQuiz: () => void }) {
  useStore()
  const a = weekDay(off, 0), b = weekDay(off, 6), long = { day: "numeric", month: "long" } as const
  const dates = `Du ${frDate(a, a.getMonth() === b.getMonth() ? { day: "numeric" } : long)} au ${frDate(b, long)}`
  const src = toShop(off), today = iso(dayAt(0))
  const shown = day ?? (off === 0 ? (new Date().getDay() + 6) % 7 : 0)
  return (
    <>
      <div className="mb-5 flex items-center gap-1">
        <h2 className="min-w-0 flex-1 font-pixel text-[clamp(30px,8.4vw,36px)] leading-[0.9] font-normal">
          {off === 0 ? "Cette semaine" : off === 1 ? "Semaine prochaine" : off === -1 ? "Semaine passée" : dates}
          {Math.abs(off) < 2 && <span className="mt-1 block font-sans text-[15px] leading-tight text-muted-foreground">{dates}</span>}
        </h2>
        <Button variant="ghost" size="icon" aria-label="Semaine précédente" disabled={off <= -WEEKS_BACK} onClick={() => onOff(off - 1)}><ChevronLeftIcon /></Button>
        <Button variant="ghost" size="icon" aria-label="Semaine suivante" onClick={() => onOff(off + 1)}><ChevronRightIcon /></Button>
      </div>
      <div className="mb-5 grid grid-cols-7 gap-1.5 lg:hidden" role="group" aria-label="Jour affiché">
        {[0, 1, 2, 3, 4, 5, 6].map((n) => {
          const d = weekDay(off, n), on = n === shown, has = MEALS.some(([m]) => view("plan").has(iso(d) + "_" + m))
          return (
            <button key={n} aria-pressed={on} onClick={() => onDay(n)}
              className={cn("px flex min-w-0 flex-col items-center py-2 leading-none outline-none", on ? "bg-leaf text-background" : "hover:bg-accent", iso(d) === today && !on && "text-primary")}>
              <span className="sr-only">{frDate(d, { weekday: "long", day: "numeric", month: "long" })}</span>
              <span aria-hidden="true" className="text-sm">{frDate(d, { weekday: "narrow" })}</span><span aria-hidden="true" className="mt-1 font-pixel text-2xl leading-none">{d.getDate()}</span>
              <i className={cn("mt-1 size-1.5", has && (on ? "bg-background" : "bg-leaf"))} />
            </button>)
        })}
      </div>
      {[0, 1, 2, 3, 4, 5, 6].map((n) => {
        const d = weekDay(off, n), key = iso(d)
        const kcal = MEALS.reduce((t, [m]) => { const p = view("plan").get(key + "_" + m); return t + (p?.recipeId ? mealMacro(p.recipeId, num(p.portion) || 1).kcal : 0) }, 0)
        return (
          <div key={key} className={cn("lg:py-3", n !== shown && "max-lg:hidden")}>
            <h3 className={cn("mb-3 flex items-baseline gap-2 text-[18px] leading-tight font-semibold", key === today && "text-primary")}>
              {capital(frDate(d, { weekday: "long" }))}
              <span className="text-sm font-normal text-muted-foreground">{key === today ? "Aujourd’hui" : frDate(d, { day: "numeric", month: "short" })}</span>
              {kcal > 0 && <span className="ml-auto text-sm font-normal text-muted-foreground">≈ {kcalText(kcal)}</span>}
            </h3>
            <div className="grid gap-3 lg:grid-cols-4">{MEALS.map(([m, label]) => <Slot key={m} slot={key + "_" + m} label={label} onOpen={() => onSlot(key + "_" + m)} />)}</div>
          </div>
        )
      })}
      {src.length > 0 && (
        <div className="sticky bottom-[calc(76px+env(safe-area-inset-bottom,0px))] mt-4 lg:bottom-4">
          <Button className="h-13 w-full text-[17px]" onClick={() => onShop(src)}>Ajouter {src.length} repas aux courses</Button>
        </div>
      )}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-[15px] text-muted-foreground">
        <Button variant="secondary" onClick={onQuiz}><WandSparklesIcon />Générer un menu</Button>
        <span className="flex items-center gap-3">Je cuisine pour <span className="text-foreground"><Stepper value={persons()} max={20} onChange={setPersons} /></span></span>
        {off !== 0 && <Button variant="ghost" onClick={() => onOff(0)}>Revenir à cette semaine</Button>}
      </div>
    </>
  )
}
