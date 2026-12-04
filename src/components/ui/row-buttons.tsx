import Link from "next/link";
import { ArrowUpRight, Pencil, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "./button";

type Props = { href?: string; name: string; onEdit?: () => void; onDelete: () => void };

export function RowButtons({ href, name, onEdit, onDelete }: Props) {
  return (
    <div className="flex items-center justify-end gap-2">
      {href && (
        <Link href={href} aria-label={`View ${name}`} className={buttonVariants({ variant: "secondary", className: "px-3" })}>
          <ArrowUpRight className="size-4" aria-hidden />
        </Link>
      )}
      {onEdit && (
        <Button variant="secondary" className="px-3" aria-label={`Edit ${name}`} onClick={onEdit}>
          <Pencil className="size-4" aria-hidden />
        </Button>
      )}
      <Button variant="danger" className="px-3" aria-label={`Delete ${name}`} onClick={onDelete}>
        <Trash2 className="size-4" aria-hidden />
      </Button>
    </div>
  );
}