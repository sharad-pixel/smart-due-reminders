import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export interface EditableLine {
  key: string;
  description: string;
  quantity: string;
  unit_price: string;
  product_id?: string | null;
  product_description?: string | null;
  unit_type?: string | null;
  pricing_model?: string | null;
  billing_period?: string | null;
}

export const lineTotal = (l: EditableLine) =>
  Math.round((parseFloat(l.quantity) || 0) * (parseFloat(l.unit_price) || 0) * 100) / 100;

export const linesSubtotal = (lines: EditableLine[]) =>
  Math.round(lines.reduce((s, l) => s + lineTotal(l), 0) * 100) / 100;

export const newLine = (): EditableLine => ({
  key: crypto.randomUUID(),
  description: "",
  quantity: "1",
  unit_price: "",
});

interface Props {
  lines: EditableLine[];
  onChange: (lines: EditableLine[]) => void;
  currency: string;
}

export function EditableLineItems({ lines, onChange, currency }: Props) {
  const update = (key: string, patch: Partial<EditableLine>) =>
    onChange(lines.map((l) => (l.key === key ? { ...l, ...patch } : l)));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label>Products</Label>
        <Button type="button" variant="outline" size="sm" onClick={() => onChange([...lines, newLine()])}>
          <Plus className="h-3.5 w-3.5 mr-1" /> Add product
        </Button>
      </div>
      {lines.length === 0 ? (
        <p className="text-xs text-muted-foreground">No products. Add one, or enter the subtotal below.</p>
      ) : (
        <div className="space-y-2">
          {lines.map((l) => (
            <div key={l.key} className="grid grid-cols-12 gap-2 items-center">
              <Input
                className="col-span-5"
                placeholder="Product / description"
                aria-label="Product description"
                value={l.description}
                onChange={(e) => update(l.key, { description: e.target.value })}
              />
              <Input
                className="col-span-2"
                type="number"
                step="any"
                min="0"
                aria-label="Quantity"
                placeholder="Qty"
                value={l.quantity}
                onChange={(e) => update(l.key, { quantity: e.target.value })}
              />
              <Input
                className="col-span-2"
                type="number"
                step="0.01"
                min="0"
                aria-label="Unit price"
                placeholder="Price"
                value={l.unit_price}
                onChange={(e) => update(l.key, { unit_price: e.target.value })}
              />
              <span className="col-span-2 text-right text-xs tabular-nums">{formatCurrency(lineTotal(l), currency)}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="col-span-1 h-8 w-8"
                aria-label="Remove product"
                onClick={() => onChange(lines.filter((x) => x.key !== l.key))}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <div className="flex justify-between text-xs font-medium border-t pt-1">
            <span>Products subtotal</span>
            <span>{formatCurrency(linesSubtotal(lines), currency)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
