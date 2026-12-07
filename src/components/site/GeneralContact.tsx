import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { ContactModal } from "@/components/lp/ContactModal";
import { pushEvent } from "@/components/lp/LpProvider";
import { GENERAL_CONTACT_FORM } from "@/lib/general-contact-form";

const OPEN_EVENT = "allied:open-general-contact";
type SubmissionOrigin = { formulario: string; pagina: string };
type ContactRequest = { trigger: HTMLElement | null; submissionOrigin?: SubmissionOrigin };

export function openGeneralContact(trigger: HTMLElement | null, buttonName: string, submissionOrigin?: SubmissionOrigin) {
  const source = window.location.pathname;
  pushEvent("cta_click", { button_name: buttonName, source });
  pushEvent("modal_open", { modal_name: "lead_form", source });
  window.dispatchEvent(new CustomEvent<ContactRequest>(OPEN_EVENT, {
    detail: { trigger, ...(submissionOrigin ? { submissionOrigin } : {}) },
  }));
}

/** Single general HubSpot modal per page; links dispatch an event so the modal survives menus unmounting. */
export function GeneralContactHost() {
  const [open, setOpen] = useState(false);
  const [submissionOrigin, setSubmissionOrigin] = useState<SubmissionOrigin | undefined>();
  const triggerRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const onOpen = (e: Event) => {
      const request = (e as CustomEvent<ContactRequest>).detail;
      triggerRef.current = request.trigger;
      setSubmissionOrigin(request.submissionOrigin);
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);
  return (
    <ContactModal
      open={open}
      onOpenChange={setOpen}
      title="Vamos conversar sobre a TI da sua empresa?"
      formId={GENERAL_CONTACT_FORM.formId}
      description={GENERAL_CONTACT_FORM.description}
      product={GENERAL_CONTACT_FORM.product}
      source={typeof window !== "undefined" ? window.location.pathname : "site"}
      returnFocusRef={triggerRef}
      submissionOrigin={submissionOrigin}
    />
  );
}

/** Link to /contato that opens the general form in place; modified clicks follow the link. */
export function GeneralContactLink({
  children,
  className,
  buttonName,
  onActivate,
  fallbackFocus,
}: {
  children: ReactNode;
  className?: string;
  buttonName: string;
  onActivate?: () => void;
  fallbackFocus?: () => HTMLElement | null;
}) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const target = e.currentTarget;
    onActivate?.();
    openGeneralContact(target.isConnected ? target : fallbackFocus?.() ?? null, buttonName);
  };
  return (
    <a href="/contato" className={className} onClick={onClick}>
      {children}
    </a>
  );
}
