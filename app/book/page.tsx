import type { Metadata } from "next";

import { BookPageForm } from "@/components/booking/BookPageForm";
import { BrandPanel } from "@/components/booking/BrandPanel";
import { booking } from "@/content/booking";

export const metadata: Metadata = { title: booking.title };

export default function BookPage() {
  return (
    <div className="bg-surface max-tablet:bg-white">
      <div className="container-ampy py-8 tablet:py-14 laptop:grid laptop:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] laptop:items-start laptop:gap-8 desktop:gap-12">
        <BrandPanel className="rounded-[24px] p-10 laptop:sticky laptop:top-[calc(var(--header-h)+24px)] laptop:h-[min(640px,100svh-var(--header-h)-48px)]" />
        <div className="mx-auto w-full max-w-[640px] tablet:rounded-[24px] tablet:bg-white tablet:p-10 tablet:shadow-soft laptop:max-w-none">
          <h1 className="text-[1.75rem] leading-tight font-semibold tablet:text-[2.25rem]">
            {booking.title}
          </h1>
          {/* Laptop+: shown in the panel instead, still read out here */}
          <p className="mt-2 text-muted-ink laptop:sr-only">
            {booking.trustLine}
          </p>
          <div className="mt-7">
            <BookPageForm />
          </div>
        </div>
      </div>
    </div>
  );
}
