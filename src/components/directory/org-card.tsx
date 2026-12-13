import { BadgeCheck, CircleDashed, ExternalLink, MapPin, Phone } from "lucide-react";
import { CATEGORY_LABELS } from "@/data/categories";
import type { Organisation } from "@/data/organisations";

function isLink(value: string) {
  return /^https?:\/\//.test(value);
}

export function OrgCard({ org }: { org: Organisation }) {
  return (
    <article className="rounded-xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="min-w-0 text-lg font-bold">{org.name}</h3>
        {org.verified ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-leaf-soft px-2.5 py-1 text-xs font-semibold text-leaf">
            <BadgeCheck className="size-3.5" aria-hidden="true" />
            Verified
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-marigold-soft px-2.5 py-1 text-xs font-semibold text-marigold-foreground">
            <CircleDashed className="size-3.5" aria-hidden="true" />
            Not yet verified
          </span>
        )}
      </div>

      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Accepted materials
          </dt>
          <dd className="mt-1 flex flex-wrap gap-1.5">
            {org.accepts.map((category) => (
              <span key={category} className="rounded-md bg-secondary px-2 py-0.5 font-medium">
                {CATEGORY_LABELS[category]}
              </span>
            ))}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Location
          </dt>
          <dd className="mt-1 flex items-center gap-1.5">
            <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            {org.location}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Contact
          </dt>
          <dd className="mt-1 flex items-center gap-1.5">
            <Phone className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            {org.contact ?? <span className="text-muted-foreground">Not provided</span>}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Website or social media
          </dt>
          <dd className="mt-1 flex items-center gap-1.5">
            <ExternalLink className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            {org.website === null ? (
              <span className="text-muted-foreground">Not provided</span>
            ) : isLink(org.website) ? (
              <a
                href={org.website}
                target="_blank"
                rel="noopener noreferrer"
                className="min-w-0 break-all font-medium text-primary underline underline-offset-4"
              >
                {org.website}
              </a>
            ) : (
              org.website
            )}
          </dd>
        </div>
      </dl>

      <p className="mt-4 rounded-lg bg-muted px-3 py-2 text-sm">
        <span className="font-semibold">Note: </span>
        {org.note}
      </p>
      {!org.verified && (
        <p className="mt-2 text-xs text-muted-foreground">
          These details were provided by a user and have not been independently confirmed.
        </p>
      )}
    </article>
  );
}
