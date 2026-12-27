import { useMemo, type FormEvent } from "react"
import { CopyIcon, EllipsisIcon } from "lucide-react"
import { toast } from "sonner"
import { Gauge, Pixel } from "@/components/pixel"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { AISLES, capital, formatQty, parseLine } from "@/lib/food"
import { addOps, commit, ready, shelf, total, useStore, view } from "@/lib/store"
import { foodSprite } from "@/lib/sprites"
import type { Ingredient, Item } from "@/lib/types"
import { cn } from "@/lib/utils"

type Row = Item & { id: string }
const byName = (a: Row, b: Row) => String(a.name).localeCompare(String(b.name), "fr")

const SHELF = ["bg-(--d2)", "bg-(--d0)", "bg-(--d4)", "bg-(--d1)", "bg-(--d0)", "bg-(--d3)", "bg-(--d4)", "bg-(--d1)", "bg-(--d4)", "bg-(--d3)"]

/* Une tuile à toucher : tout le carré coche l'article, le coin ouvre ses réglages. */
function ItemTile({ item, onEdit }: { item: Row; onEdit: () => void }) {
  const { id, ...data } = item, name = capital(item.name).replace(" %", "\u00a0%")
  return (
    <li className={cn("pxx relative flex", item.done ? "bg-taken" : "bg-card")}>
      <label className="flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1 px-1.5 pt-3 pb-3 text-center">
        <Checkbox className="absolute top-2 left-2" checked={item.done} aria-label={name} onCheckedChange={(v) => commit([["items", id, { ...data, done: v === true }]])} />
        <span className={cn("pxx mt-6 grid size-16 place-items-center", item.done ? "bg-background/50" : SHELF[AISLES.indexOf(shelf(item))])}><Pixel name={foodSprite(item.name, shelf(item))} size={48} /></span>
        <span className={cn("w-full text-[15px] leading-[1.15] font-medium wrap-break-word", item.done && "line-through")}>{name}</span>
        <span className="font-pixel text-xl leading-none text-leaf">{item.done ? "Pris" : formatQty(total(item), item.unit || "", true)}</span>
      </label>
      <Button variant="ghost" size="icon" className="absolute top-0 right-0" aria-label={"Modifier " + item.name} onClick={onEdit}><EllipsisIcon /></Button>
    </li>
  )
}
const GRID = "grid grid-cols-3 gap-2 sm:grid-cols-6"
const SPAN = ["", "", "col-span-2", "col-span-3", "col-span-3 sm:col-span-4", "col-span-3 sm:col-span-5"]

export function ShoppingList({ text, onText, onEdit }: { text: string; onText: (s: string) => void; onEdit: (id: string) => void }) {
  const v = useStore()
  const rows: Row[] = [...view("items")].map(([id, i]) => ({ ...i, id })).sort(byName)
  const left = rows.filter((i) => !i.done), done = rows.filter((i) => i.done)
  const groups = AISLES.map((a) => [a, left.filter((i) => shelf(i) === a)] as const).filter(([, l]) => l.length)
  const known = useMemo(() => [...new Set([...view("recipes").values()].flatMap((r) => (r.ingredients ?? []).map((i) => String(i.name))))].sort(), [v])

  function add(e: FormEvent) {
    e.preventDefault()
    const l = text.split(/[;\n]|,(?!\d)/).map(parseLine).filter((i): i is Ingredient => !!i)
    if (l.length && commit(addOps(l), l.length > 1 ? l.length + " articles ajoutés" : undefined)) onText("")
  }
  async function copy() {
    const t = groups.map(([a, l]) => a + "\n" + l.map((i) => "- " + [i.name, formatQty(total(i), i.unit || "", true)].filter(Boolean).join(" : ")).join("\n")).join("\n\n")
    try { await navigator.clipboard.writeText(t); toast("Liste copiée") } catch { toast.error("La copie n’est pas autorisée ici.") }
  }

  return (
    <>
      <div className="mb-3 flex min-h-11 items-center gap-2">
        <h2 className="flex-1 font-pixel text-4xl leading-none font-normal">À acheter</h2>
        {left.length > 0 && <Button variant="ghost" size="icon" aria-label="Copier la liste" onClick={copy}><CopyIcon /></Button>}
      </div>
      <form onSubmit={add} className="flex gap-2">
        <Input id="add" list="known" autoComplete="off" enterKeyHint="done" aria-label="Article à ajouter" placeholder="6 œufs, lait, 500 g farine" className="bg-card" value={text} onChange={(e) => onText(e.target.value)} />
        <datalist id="known">{known.map((n) => <option key={n} value={n} />)}</datalist>
        <Button>Ajouter</Button>
      </form>
      {rows.length === 0 && ready() && (
        <Empty className="pxx mt-4 bg-card">
          <EmptyHeader>
            <EmptyMedia><Pixel name="crate" size={96} /></EmptyMedia>
            <EmptyTitle className="font-pixel text-3xl font-normal">Ta liste est vide</EmptyTitle>
            <EmptyDescription className="text-base">Écris un article ci-dessus, ou choisis tes repas et envoie leurs ingrédients ici.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent ><Button asChild variant="secondary"><a href="#semaine">Choisir mes repas</a></Button></EmptyContent>
        </Empty>
      )}
      {rows.length > 0 && (
        <>
          <p className="mt-4 mb-1 font-pixel text-2xl leading-none">{!done.length ? `${rows.length} ${rows.length > 1 ? "articles" : "article"}` : left.length ? `${done.length} / ${rows.length} dans le panier` : "Panier complet, bravo !"}</p>
          {done.length > 0 && <Gauge value={done.length} max={rows.length} />}
        </>
      )}
      <div className={cn(GRID, "mt-6 items-start gap-y-8")}>
        {groups.map(([a, l]) => (
          <section key={a} className={cn("grid grid-cols-subgrid gap-y-1.5", SPAN[l.length] ?? "col-span-3 sm:col-span-6")}>
            <h3 className="col-span-full font-pixel text-[22px] leading-[0.95] font-normal text-leaf">{a}</h3>
            <ul className="col-span-full grid grid-cols-subgrid gap-y-2">{l.map((i) => <ItemTile key={i.id} item={i} onEdit={() => onEdit(i.id)} />)}</ul>
          </section>
        ))}
      </div>
      {done.length > 0 && (
        <section className="mt-6">
          <div className="mb-2 flex items-center gap-2">
            <h3 className="flex-1 font-pixel text-[26px] leading-none font-normal text-leaf">Dans le panier</h3>
            <Button variant="secondary" onClick={() => commit(done.map((i) => ["items", i.id, null]), done.length > 1 ? done.length + " articles retirés" : "1 article retiré")}>Retirer de la liste</Button>
          </div>
          <ul className={GRID}>{done.map((i) => <ItemTile key={i.id} item={i} onEdit={() => onEdit(i.id)} />)}</ul>
        </section>
      )}
    </>
  )
}
