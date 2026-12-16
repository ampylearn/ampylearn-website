"use client";

import "./faqs.css";

import { motion } from "motion/react";
import { Accordion as AccordionPrimitive } from "radix-ui";
import { useRef, useState } from "react";

import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { Faq } from "@/content/types";
import { scrollToPosition } from "@/lib/scroll";

import { EdText } from "../educators/EdText";

/** Longer than the open and close animation in faqs.css. */
const SETTLED_MS = 450;

export function FaqList({ items }: { items: Faq[] }) {
  const [open, setOpen] = useState(items[0].id);
  const list = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const onValueChange = (id: string) => {
    setOpen(id);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      // Closing a long answer above can push the new one off the top.
      const item = list.current?.querySelector<HTMLElement>(
        "[data-slot=accordion-item][data-state=open]",
      );
      if (item && item.getBoundingClientRect().top < 0) scrollToPosition(item);
    }, SETTLED_MS);
  };

  return (
    <Accordion
      ref={list}
      type="single"
      collapsible
      value={open}
      onValueChange={onValueChange}
    >
      <Stagger className="flex flex-col gap-3 tablet:gap-4">
        {items.map(({ id, question, answer }) => (
          <StaggerItem key={id}>
            <AccordionItem value={id} className="faq-item">
              <AccordionTrigger
                className="cursor-pointer items-start gap-4 rounded-[20px] p-5 font-display text-[1.1875rem] leading-snug font-semibold hover:no-underline tablet:p-6 laptop:p-7 laptop:text-[1.375rem]"
                icon={<PlusIcon open={open === id} />}
              >
                {question}
              </AccordionTrigger>
              {/* Always in the page, for search engines: faqs.css hides it. */}
              <AccordionPrimitive.Content forceMount className="faq-answer">
                <div className="min-h-0 overflow-hidden">
                  <p className="max-w-[68ch] px-5 pb-5 text-pretty text-muted-ink tablet:px-6 tablet:pb-6 laptop:px-7 laptop:pb-7">
                    <EdText>{answer}</EdText>
                  </p>
                </div>
              </AccordionPrimitive.Content>
            </AccordionItem>
          </StaggerItem>
        ))}
      </Stagger>
    </Accordion>
  );
}

function PlusIcon({ open }: { open: boolean }) {
  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-7 shrink-0 rounded-full bg-surface text-ampy-royal"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      initial={false}
      animate={{ rotate: open ? 45 : 0 }}
      transition={{ type: "spring", duration: 0.45, bounce: 0.35 }}
    >
      <path d="M12 6.5 V17.5 M6.5 12 H17.5" />
    </motion.svg>
  );
}
