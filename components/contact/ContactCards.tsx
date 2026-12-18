import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  type LucideIcon,
} from "lucide-react";

import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";
import { readablePhone, whatsappUrl } from "@/lib/contact";

import { CopyButton } from "./CopyButton";
import { SOCIAL_NAMES, SocialIcon } from "./SocialIcon";

const NEW_TAB = { target: "_blank", rel: "noopener" };

/** One card for each detail the client has supplied (content/site.ts). */
export function ContactCards() {
  const { email, phone, whatsapp, address, mapUrl, hours } = site.contact;

  return (
    <Stagger as="ul" className="grid gap-4 tablet:grid-cols-2 tablet:gap-5">
      {whatsapp && (
        <Card icon={MessageCircle} title="WhatsApp">
          <Value>{readablePhone(whatsapp)}</Value>
          <Actions>
            <ActionLink href={whatsappUrl(whatsapp)} {...NEW_TAB}>
              Chat on WhatsApp
            </ActionLink>
          </Actions>
        </Card>
      )}
      {phone && (
        <Card icon={Phone} title="Phone">
          <Value>{readablePhone(phone)}</Value>
          <Actions>
            <ActionLink href={`tel:${phone}`}>Call</ActionLink>
            <CopyButton value={phone} what="Phone" />
          </Actions>
        </Card>
      )}
      {email && (
        <Card icon={Mail} title="Email">
          <Value>
            {/* A long address breaks before the @. */}
            {email.slice(0, email.indexOf("@"))}
            <wbr />
            {email.slice(email.indexOf("@"))}
          </Value>
          <Actions>
            <ActionLink href={`mailto:${email}`}>Email</ActionLink>
            <CopyButton value={email} what="Email" />
          </Actions>
        </Card>
      )}
      {address && (
        <Card icon={MapPin} title="Address">
          <Value>{address}</Value>
          {mapUrl && (
            <Actions>
              <ActionLink href={mapUrl} {...NEW_TAB}>
                Open in Maps
              </ActionLink>
            </Actions>
          )}
        </Card>
      )}
      {hours && (
        <Card icon={Clock} title="Hours">
          <Value>{hours}</Value>
        </Card>
      )}
      {site.social.length > 0 && (
        <Card icon={Share2} title="Social">
          <ul role="list" className="mt-3 -ml-2 flex flex-wrap gap-1">
            {site.social.map(({ platform, url }) => (
              <li key={url}>
                <a
                  href={url}
                  aria-label={SOCIAL_NAMES[platform]}
                  {...NEW_TAB}
                  className="grid size-11 place-items-center rounded-full text-ampy-royal hover:bg-surface active:bg-surface"
                >
                  <SocialIcon platform={platform} className="size-5.5" />
                </a>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </Stagger>
  );
}

/** An odd last card fills its row. */
function Card({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <StaggerItem as="li" className="tablet:last:odd:col-span-2">
      {/* Its own element: Motion owns the transform of the one above. */}
      <div className="flex h-full flex-col rounded-[20px] glass p-5 shadow-soft transition-[translate,scale,box-shadow] duration-200 hover:shadow-lift active:scale-[0.99] motion-safe:hover:-translate-y-1 tablet:p-6">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="grid size-11 shrink-0 place-items-center rounded-full bg-surface text-ampy-royal"
          >
            <Icon className="size-5" />
          </span>
          <h2 className="text-[1.25rem] leading-tight font-semibold">
            {title}
          </h2>
        </div>
        {children}
      </div>
    </StaggerItem>
  );
}

const Value = ({ children }: { children: React.ReactNode }) => (
  <p className="mt-4 wrap-anywhere whitespace-pre-line text-ampy-navy">
    {children}
  </p>
);

const Actions = ({ children }: { children: React.ReactNode }) => (
  <div className="mt-auto flex items-center gap-2 pt-5">{children}</div>
);

function ActionLink(props: React.ComponentProps<"a">) {
  return (
    <Button
      asChild
      variant="outline"
      className="border-ampy-royal/30 px-5 text-ampy-royal hover:text-ampy-royal active:bg-surface"
    >
      <a {...props} />
    </Button>
  );
}
