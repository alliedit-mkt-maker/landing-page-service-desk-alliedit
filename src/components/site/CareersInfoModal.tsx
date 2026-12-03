import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { pushEvent } from "@/components/lp/LpProvider";
import { CAREERS_EMAIL, CAREERS_SUBJECT_TEMPLATE } from "@/lib/careers";

/** Pop-up informativo de candidatura por e-mail (sem formulário e sem envio pelo site). */
export function CareersInfoModal({
  open,
  onOpenChange,
  returnFocus,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  returnFocus?: () => HTMLElement | null;
}) {
  const [copy, setCopy] = useState<"idle" | "ok" | "fail">("idle");

  useEffect(() => {
    if (open) {
      setCopy("idle");
      pushEvent("modal_open", { modal_name: "career_info", source: window.location.pathname });
    }
  }, [open]);

  const mailto = `mailto:${CAREERS_EMAIL}?subject=${encodeURIComponent(CAREERS_SUBJECT_TEMPLATE)}`;

  const onCopy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("no clipboard");
      await navigator.clipboard.writeText(CAREERS_EMAIL);
      setCopy("ok");
      window.setTimeout(() => setCopy((c) => (c === "ok" ? "idle" : c)), 2000);
    } catch {
      setCopy("fail");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[92vh] max-w-lg overflow-y-auto rounded-none font-inter sm:rounded-none"
        onCloseAutoFocus={(e) => {
          const el = returnFocus?.();
          if (el?.isConnected) {
            e.preventDefault();
            el.focus();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle className="text-2xl font-extrabold tracking-tight text-[#046E8B]">Trabalhe Conosco</DialogTitle>
          <DialogDescription className="pt-1 text-[15px] leading-relaxed text-foreground/75">
            Quer fazer parte do time da Allied IT? Envie seu currículo para{" "}
            <span className="select-all font-semibold text-foreground">{CAREERS_EMAIL}</span>.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-[15px] leading-relaxed text-foreground/75">
          <p>No assunto do e-mail, use este padrão: Nome do cargo + Localidade + Seu nome.</p>
          <p className="border-l-2 border-[#D4A017] bg-foreground/5 px-3 py-2 text-[13px] font-semibold text-foreground/85">
            Analista de Suporte - São Paulo - Maria Silva
          </p>
          <p>Anexe o currículo ao e-mail.</p>
        </div>
        <div className="mt-2 flex flex-col gap-3">
          <a
            href={mailto}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-none bg-[#046E8B] px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#035a72]"
          >
            ENVIAR CURRÍCULO
          </a>
          <button
            type="button"
            onClick={onCopy}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-none border border-foreground/20 px-6 py-3 text-[13px] font-semibold text-foreground/80 transition-colors hover:bg-foreground/5"
          >
            Copiar e-mail
          </button>
          <p aria-live="polite" className="min-h-5 text-center text-[13px] text-foreground/70">
            {copy === "ok" && "E-mail copiado"}
            {copy === "fail" && <span className="select-all font-semibold text-foreground">{CAREERS_EMAIL}</span>}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
