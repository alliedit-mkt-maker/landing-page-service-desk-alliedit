import { Button } from "@/components/ui/button";
import { openGeneralContact } from "./GeneralContact";
import { blogSubmissionOrigin } from "@/lib/blog-contact";

export function BlogContactButton({ placement }: { placement: "inline" | "end" }) {
  return (
    <div className="flex justify-center py-8">
      <Button variant="ghost" className="font-inter h-11 rounded-none border border-[var(--site-blue)] px-8 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--site-blue)] hover:bg-[var(--site-blue)] hover:text-primary-foreground"
        onClick={event => openGeneralContact(event.currentTarget, `blog_${placement}`, blogSubmissionOrigin(window.location.origin, window.location.pathname))}>
        Falar com especialista
      </Button>
    </div>
  );
}