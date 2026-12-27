import { ChevronRightIcon, CircleUserRoundIcon } from "lucide-react"
import { Pixel } from "@/components/pixel"
import { Button } from "@/components/ui/button"
import { DaySummary, MealRow, type OnFood } from "@/components/track"
import { Slot } from "@/components/week"
import { capital } from "@/lib/food"
import { dayAt, frDate, iso, MEALS, ready, useStore, view } from "@/lib/store"

/** Une seule chose à la fois : les prochains repas, puis un raccourci vers la liste. */
export function Home({ onSlot, onQuiz, onAccount, onFood }: { onFood: OnFood; onSlot: (s: string) => void; onQuiz: () => void; onAccount: () => void }) {
  useStore()
  if (!ready()) return null
  // Aujourd'hui, sinon le prochain jour prévu dans les deux semaines.
  const planned = (n: number) => MEALS.some(([m]) => view("plan").has(iso(dayAt(n)) + "_" + m))
  const n = Array.from({ length: 15 }, (_, i) => i).find(planned)
  const day = dayAt(n ?? 0), key = iso(day)
  const items = [...view("items").values()], left = items.filter((i) => !i.done).length
  return (
    <div className="mx-auto grid max-w-[560px] gap-8 pt-4 lg:pt-8">
      <section aria-label="Prochains repas">
        <h2 className="font-pixel text-[clamp(38px,10vw,48px)] leading-none font-normal">{n === undefined ? "Rien de prévu" : n === 0 ? "Aujourd’hui" : n === 1 ? "Demain" : capital(frDate(day, { weekday: "long" }))}</h2>
        {n === undefined ? (
          <>
            <p className="mt-2 mb-5 text-muted-foreground">Réponds à quelques questions et ton menu de la semaine se remplit.</p>
            <Button className="h-13 w-full text-[17px]" onClick={onQuiz}>Générer un menu</Button>
          </>
        ) : (
          <>
            <p className="mt-1 mb-5 text-muted-foreground">{capital(frDate(day, n > 1 ? { day: "numeric", month: "long" } : { weekday: "long", day: "numeric", month: "long" }))}</p>
            <div className="grid gap-3">{MEALS.map(([m, label]) => view("plan").has(key + "_" + m) && (n === 0 ? <MealRow key={m} slot={key + "_" + m} label={label} onOpen={() => onSlot(key + "_" + m)} onFood={onFood} /> : <Slot key={m} slot={key + "_" + m} label={label} onOpen={() => onSlot(key + "_" + m)} />))}</div>
          </>
        )}
      </section>
      <a href="#suivi" className="pxx block bg-card p-4 outline-none hover:brightness-95 focus-visible:shadow-[inset_0_0_0_4px_var(--ring)]"><DaySummary date={iso(dayAt(0))} /></a>
      <a href="#courses" className="pxx flex items-center gap-4 bg-taken p-4 outline-none hover:brightness-95 focus-visible:shadow-[inset_0_0_0_4px_var(--ring)]">
        <Pixel name="crate" size={48} />
        <span className="flex-1 leading-tight"><b className="block text-lg font-semibold">Ma liste de courses</b>{left ? `${left} ${left > 1 ? "articles" : "article"} à acheter` : items.length ? "Tout est dans le panier" : "Elle est vide"}</span>
        <ChevronRightIcon />
      </a>
      <Button variant="ghost" className="justify-self-center lg:hidden" onClick={onAccount}><CircleUserRoundIcon />Mon compte</Button>
    </div>
  )
}
