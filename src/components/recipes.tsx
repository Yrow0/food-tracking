import { ClockIcon, HeartIcon, PlusIcon, UsersIcon } from "lucide-react"
import { Pixel } from "@/components/pixel"
import { Button } from "@/components/ui/button"
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { CATS, num, slug } from "@/lib/food"
import { ready, sortedRecipes, useStore } from "@/lib/store"
import { dishSprite } from "@/lib/sprites"
import { cn } from "@/lib/utils"

export const TINTS = ["bg-(--d0)", "bg-(--d1)", "bg-(--d2)", "bg-(--d3)", "bg-(--d4)", "bg-(--d5)"]

type Props = { q: string; cat: string; onQ: (s: string) => void; onCat: (s: string) => void; onOpen: (id: string) => void; onNew: () => void }
export function Recipes({ q, cat, onQ, onCat, onOpen, onNew }: Props) {
  useStore()
  const all = sortedRecipes(), key = q.trim() ? slug(q) : ""
  const cats = [["all", "Toutes"], ["fav", "Favoris"], ...CATS.filter((c) => all.some(([, r]) => r.cat === c)).map((c) => [c, c])]
  const list = all.filter(([, r]) => (!cat || (cat === "fav" ? r.fav : r.cat === cat)) && (!key || [r.name, ...(r.ingredients ?? []).map((i) => i.name)].some((x) => slug(String(x)).includes(key))))
  return (
    <>
      <div className="mb-3 flex items-center gap-2">
        <h2 className="flex-1 font-pixel text-4xl leading-none font-normal">Mes recettes</h2>
        <Button onClick={onNew}><PlusIcon />Nouvelle recette</Button>
      </div>
      <Input id="rq" type="search" aria-label="Chercher une recette" placeholder="Chercher un plat ou un ingrédient" className="bg-card" value={q} onChange={(e) => onQ(e.target.value)} />
      <ToggleGroup type="single" spacing={2} value={cat || "all"} onValueChange={(v) => onCat(!v || v === "all" ? "" : v)} aria-label="Type de recette" className="-mx-4 my-4 flex w-auto max-w-none gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
        {cats.map(([v, l]) => <ToggleGroupItem key={v} value={v} className="px h-11 shrink-0 bg-card px-4 text-base data-[state=on]:bg-leaf data-[state=on]:text-background">{l}</ToggleGroupItem>)}
      </ToggleGroup>
      {list.length > 0 && (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))] gap-3">
          {list.map(([id, r]) => (
            <li key={id} className="grid">
              <button className="group grid text-left outline-none" onClick={() => onOpen(id)}>
                <Card className={cn("pxx min-h-29 flex-row items-center gap-3 rounded-none border-0 bg-card p-3 shadow-none group-hover:brightness-95 group-focus-visible:shadow-[inset_0_0_0_4px_var(--ring)]")}>
                  <span className={cn("pxx grid size-20 shrink-0 place-items-center", TINTS[Math.max(0, CATS.indexOf(r.cat))])}><Pixel name={dishSprite(r.name)} size={60} /></span>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <CardHeader className="block p-0"><CardTitle className="flex gap-2 text-lg leading-[1.15] font-semibold"><span className="min-w-0 flex-1 wrap-anywhere">{r.name}</span>{r.fav && <HeartIcon className="mt-0.5 size-5 fill-current" aria-label="Favori" />}</CardTitle></CardHeader>
                  <CardFooter className="gap-3 p-0 font-pixel text-xl leading-none">
                    {!!r.minutes && <span className="flex items-center gap-1.5"><ClockIcon className="size-4" />{num(r.minutes)} min</span>}
                    <span className="flex items-center gap-1.5"><UsersIcon className="size-4" />{num(r.servings)} pers.</span>
                  </CardFooter>
                  </div>
                </Card>
              </button>
            </li>
          ))}
        </ul>
      )}
      {!list.length && all.length > 0 && <p className="text-muted-foreground">Aucune recette ne correspond.</p>}
      {!all.length && ready() && (
        <Empty className="pxx bg-card"><EmptyHeader>
          <EmptyMedia><Pixel name="pot" size={96} /></EmptyMedia>
          <EmptyTitle className="font-pixel text-3xl font-normal">Aucune recette pour le moment</EmptyTitle>
          <EmptyDescription className="text-base">Ajoute ta première recette. Ses ingrédients pourront partir dans ta liste de courses en un geste.</EmptyDescription>
        </EmptyHeader></Empty>
      )}
    </>
  )
}
