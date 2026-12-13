import {
  ExternalLink,
  Mail,
  MapPin,
  Navigation,
  Phone,
} from "lucide-react";
import { CATEGORY_LABELS } from "@/data/categories";
import type { Organisation } from "@/data/organisations";

function isLink(value: string) {
  return /^https?:\/\//.test(value);
}

function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

function directionsUrl(org: Organisation) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${org.name}, ${org.location}`,
  )}`;
}

export function OrgCard({ org }: { org: Organisation }) {
  // Directions only make sense for a street or area you can travel to.
  const hasPlace = !/^app-based/i.test(org.location);

  return (
    <article className="reveal rounded-xl border border-border bg-card p-5">
      <h3 className="min-w-0 text-lg font-bold">{org.name}</h3>

      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Accepted materials
          </dt>
          <dd className="mt-1 flex flex-wrap gap-1.5">
            {org.accepts.length === 0 ? (
              <span className="text-muted-foreground">Ask the organisation</span>
            ) : (
              org.accepts.map((category) => (
                <span key={category} className="rounded-md bg-secondary px-2 py-0.5 font-medium">
                  {CATEGORY_LABELS[category]}
                </span>
              ))
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Location
          </dt>
          <dd className="mt-1 flex items-center gap-1.5">
            <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="min-w-0 break-words">{org.location}</span>
          </dd>
          {org.serves && <dd className="mt-1 text-muted-foreground">Serves: {org.serves}</dd>}
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Contact
          </dt>
          <dd className="mt-1 flex items-center gap-1.5">
            <Phone className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            {org.contact ?? <span className="text-muted-foreground">Not provided</span>}
          </dd>
          {org.contacts.length > 0 && (
            <dd className="mt-2 space-y-1">
              {org.contacts.map((line) => (
                <p key={line.label + line.phone} className="flex items-center gap-1.5">
                  <span className="rounded bg-muted px-1.5 py-0.5 text-xs font-medium">
                    {line.label}
                  </span>
                  <a
                    href={telHref(line.phone)}
                    className="min-w-0 font-medium text-primary underline underline-offset-4"
                  >
                    {line.phone}
                  </a>
                </p>
              ))}
            </dd>
          )}
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Email
          </dt>
          <dd className="mt-1 flex items-center gap-1.5">
            <Mail className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            {org.email === null ? (
              <span className="text-muted-foreground">Not provided</span>
            ) : (
              <a
                href={`mailto:${org.email}`}
                className="min-w-0 break-all font-medium text-primary underline underline-offset-4"
              >
                {org.email}
              </a>
            )}
          </dd>
        </div>
        <div className="sm:col-span-2">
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

      <div className="mt-4 flex flex-wrap gap-2">
        {hasPlace && (
          <a
            href={directionsUrl(org)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-sm font-semibold text-primary transition-colors hover:bg-leaf-soft"
          >
            <Navigation className="size-4" aria-hidden="true" />
            Directions
          </a>
        )}
        {org.contact && (
          <a
            href={telHref(org.contact)}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-sm font-semibold text-primary transition-colors hover:bg-leaf-soft"
          >
            <Phone className="size-4" aria-hidden="true" />
            Call
          </a>
        )}
      </div>

      <p className="mt-4 rounded-lg bg-muted px-3 py-2 text-sm">
        <span className="font-semibold">Note: </span>
        {org.note}
      </p>
    </article>
  );
}
