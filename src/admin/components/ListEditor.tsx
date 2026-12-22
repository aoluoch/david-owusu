import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { AdminButton, IconButton, Input, Textarea } from "./ui";

function move<T>(items: T[], index: number, dir: -1 | 1): T[] {
  const target = index + dir;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

/** Reorder and remove controls for one entry of a list. */
export function RowControls<T>({
  items,
  index,
  onChange,
}: {
  items: T[];
  index: number;
  onChange: (next: T[]) => void;
}) {
  return (
    <div className="flex items-center">
      <IconButton
        icon={ArrowUp}
        label="Move up"
        disabled={index === 0}
        onClick={() => onChange(move(items, index, -1))}
      />
      <IconButton
        icon={ArrowDown}
        label="Move down"
        disabled={index === items.length - 1}
        onClick={() => onChange(move(items, index, 1))}
      />
      <IconButton
        icon={Trash2}
        label="Remove"
        danger
        onClick={() => onChange(items.filter((_, i) => i !== index))}
      />
    </div>
  );
}

/** Editor for an array of plain strings. */
export function StringListEditor({
  items,
  onChange,
  multiline = false,
  placeholder,
  addLabel = "Add item",
}: {
  items: string[];
  onChange: (next: string[]) => void;
  multiline?: boolean;
  placeholder?: string;
  addLabel?: string;
}) {
  const Control = multiline ? Textarea : Input;

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div
          key={index}
          className="flex flex-col items-end gap-1 sm:flex-row sm:items-start sm:gap-2"
        >
          <Control
            value={item}
            placeholder={placeholder}
            aria-label={`${placeholder ?? "Item"} ${index + 1}`}
            onChange={(
              e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
            ) =>
              onChange(
                items.map((it, i) => (i === index ? e.target.value : it)),
              )
            }
          />
          <RowControls items={items} index={index} onChange={onChange} />
        </div>
      ))}
      <AdminButton variant="ghost" onClick={() => onChange([...items, ""])}>
        <Plus size={16} /> {addLabel}
      </AdminButton>
    </div>
  );
}

/** Editor for an array of objects; each item is rendered via `renderItem`. */
export function ItemListEditor<T>({
  items,
  onChange,
  template,
  renderItem,
  itemLabel = "Item",
  addLabel = "Add item",
}: {
  items: T[];
  onChange: (next: T[]) => void;
  template: () => T;
  renderItem: (item: T, update: (patch: Partial<T>) => void) => ReactNode;
  itemLabel?: string;
  addLabel?: string;
}) {
  const update = (index: number, patch: Partial<T>) =>
    onChange(items.map((it, i) => (i === index ? { ...it, ...patch } : it)));

  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <div key={index} className="rounded-md bg-light p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="font-heading text-base font-semibold text-navy">
              {itemLabel} {index + 1}
            </h3>
            <RowControls items={items} index={index} onChange={onChange} />
          </div>
          <div className="space-y-4">
            {renderItem(item, (patch) => update(index, patch))}
          </div>
        </div>
      ))}
      <AdminButton
        variant="ghost"
        onClick={() => onChange([...items, template()])}
      >
        <Plus size={16} /> {addLabel}
      </AdminButton>
    </div>
  );
}
