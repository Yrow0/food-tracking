import { MinusIcon, PlusIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

export function Stepper({ value, onChange, max = 50, what = "personnes" }: { what?: string; value: number; onChange: (n: number) => void; max?: number }) {
  return (
    <span className="inline-flex items-center px bg-card">
      <Button type="button" variant="ghost" size="icon" aria-label={"Moins de " + what} disabled={value <= 1} onClick={() => onChange(value - 1)}><MinusIcon /></Button>
      <output className="min-w-7 text-center font-pixel text-2xl leading-none">{value}</output>
      <Button type="button" variant="ghost" size="icon" aria-label={"Plus de " + what} disabled={value >= max} onClick={() => onChange(value + 1)}><PlusIcon /></Button>
    </span>
  )
}
