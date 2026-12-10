import { Suspense, lazy, useEffect, useState, useRef, createContext, useContext, type ComponentProps, type MouseEvent } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Building2,
  MapPin,
  Wrench,
  Users,
  Gauge,
  XCircle,
  Quote,
} from "lucide-react";

import { Reveal as OriginalReveal, useInViewOnce } from "@/components/field-service/FsReveal";

import { useRouterState } from "@tanstack/react-router";
import "@/components/field-service/conversion.css";

const ConversionContext = createContext(false);
function Reveal(props: ComponentProps<typeof OriginalReveal>) {
  const enhanced = useContext(ConversionContext);
  return enhanced ? <ConversionReveal {...props} /> : <OriginalReveal {...props} />;
}
function ConversionReveal({ children, delay = 0, className, as: Comp = "div" }: ComponentProps<typeof OriginalReveal>) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(max-width: 767px), (prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setShown(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { setShown(true); io.disconnect(); }
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Comp ref={ref as never} className={`fs-reveal${shown ? " fs-reveal-in" : ""}${className ? ` ${className}` : ""}`} style={delay ? { transitionDelay: `${delay}s` } : undefined}>{children}</Comp>;
}

const ContactModal = lazy(() =>
  import("@/components/field-service/FsContactModal").then((m) => ({ default: m.ContactModal })),
);
import { captureUtms, pushDataLayer } from "@/components/field-service/fs-tracking";
import alliedLogo from "@/assets/field-service/allied-it-branco.png.asset.json";
import lojasMelLogo from "@/assets/field-service/lojas-mel.png.asset.json";

// Import all 33 client logos
import l01 from "@/assets/field-service/clients/logo-01.webp.asset.json";
import l02 from "@/assets/field-service/clients/logo-02.webp.asset.json";
import l03 from "@/assets/field-service/clients/logo-03.webp.asset.json";
import l04 from "@/assets/field-service/clients/logo-04.webp.asset.json";
import l05 from "@/assets/field-service/clients/logo-05.webp.asset.json";
import l06 from "@/assets/field-service/clients/logo-06.webp.asset.json";
import l07 from "@/assets/field-service/clients/logo-07.webp.asset.json";
import l08 from "@/assets/field-service/clients/logo-08.webp.asset.json";
import l09 from "@/assets/field-service/clients/logo-09.webp.asset.json";
import l10 from "@/assets/field-service/clients/logo-10.webp.asset.json";
import l11 from "@/assets/field-service/clients/logo-11.webp.asset.json";
import l12 from "@/assets/field-service/clients/logo-12.webp.asset.json";
import l13 from "@/assets/field-service/clients/logo-13.webp.asset.json";
import l14 from "@/assets/field-service/clients/logo-14.webp.asset.json";
import l15 from "@/assets/field-service/clients/logo-15.webp.asset.json";
import l17 from "@/assets/field-service/clients/logo-17.webp.asset.json";
import l18 from "@/assets/field-service/clients/logo-18.webp.asset.json";
import l19 from "@/assets/field-service/clients/logo-19.webp.asset.json";
import l20 from "@/assets/field-service/clients/logo-20.webp.asset.json";
import l21 from "@/assets/field-service/clients/logo-21.webp.asset.json";
import l22 from "@/assets/field-service/clients/logo-22.webp.asset.json";
import l23 from "@/assets/field-service/clients/logo-23.webp.asset.json";
import l24 from "@/assets/field-service/clients/logo-24.webp.asset.json";
import l25 from "@/assets/field-service/clients/logo-25.webp.asset.json";
import l26 from "@/assets/field-service/clients/logo-26.webp.asset.json";
import l27 from "@/assets/field-service/clients/logo-27.webp.asset.json";
import l28 from "@/assets/field-service/clients/logo-28.webp.asset.json";
import l29 from "@/assets/field-service/clients/logo-29.webp.asset.json";
import l30 from "@/assets/field-service/clients/logo-30.webp.asset.json";
import l31 from "@/assets/field-service/clients/logo-31.webp.asset.json";
import l32 from "@/assets/field-service/clients/logo-32.webp.asset.json";
import l33 from "@/assets/field-service/clients/logo-33.webp.asset.json";

const CLIENT_LOGOS = [
  l01, l02, l03, l04, l05, l06, l07, l08, l09, l10, l11,
  l12, l13, l14, l15, l17, l18, l19, l20, l21, l22,
  l23, l24, l25, l26, l27, l28, l29, l30, l31, l32, l33,
];

/* ---------- Header ---------- */
function Header() {
  return (
    <header className="sticky top-0 z-50 w-full bg-brand text-brand-foreground">
      <div className="mx-auto flex h-[3.85rem] max-w-7xl items-center justify-center px-6">
        <div className="flex items-center">
          <img src={alliedLogo.url} alt="Allied IT" className="h-[2.625rem] w-auto" />
        </div>
      </div>
    </header>
  );
}

/* ---------- Hero ---------- */
function LegacyHero({ onCTA }: { onCTA: () => void }) {
  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100vh-3.85rem)] items-center justify-center overflow-hidden bg-white"
    >
      <div className="mx-auto w-full max-w-7xl px-6 py-12 md:py-20">
        <p className="mb-6 text-xs font-bold uppercase tracking-[0.2em] text-accent-amber">
          Operação terceirizada de Field Service
        </p>
        <h1 className="max-w-4xl text-balance text-4xl font-black leading-[1.1] tracking-tight text-brand-deep md:text-6xl">
          Manutenção e suporte de TI presencial, em todas as suas unidades.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-foreground/70">
          Quem opera 5, 20 ou 100 endereços não resolve TI com técnico avulso. A Allied IT coloca o técnico certo, no lugar certo, com SLA medido por unidade.
        </p>
        <ul className="mt-10 grid max-w-3xl gap-3 text-left text-base text-brand-deep sm:grid-cols-1">
          {[
            "Técnicos posicionados por região, residentes ou volantes conforme o volume de cada unidade",
            "Equipes que conhecem o seu setor: varejo, hotelaria, saúde, farma, logística",
            "Dashboard em tempo real: quem fez o quê, quando e em qual unidade",
          ].map((t) => (
            <li key={t} className="flex items-start gap-3">
              <span className="mt-1 inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 border-accent-amber" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-4 md:mt-10">
          <button
            onClick={onCTA}
            className="btn-shine inline-flex items-center gap-2 bg-brand px-7 py-4 text-sm font-semibold uppercase tracking-wider text-brand-foreground transition hover:bg-brand-deep"
          >
            Falar com especialista
          </button>
        </div>
      </div>

    </section>
  );
}


/* ---------- Mobile-first hero ---------- */
function BrazilMap() {
  return <svg className="fs-brazil-map" viewBox="0 0 400 420" fill="none" aria-hidden="true">
    <path className="fs-map-outline" d="M208.5,378.2 206.1,373.2 210.0,368.9 204.9,362.9 198.1,357.9 189.2,352.2 186.0,352.5 177.3,345.6 171.7,346.5 183.3,334.4 193.0,325.7 198.9,322.1 206.1,317.1 206.3,310.0 202.0,304.8 197.7,306.6 199.4,301.4 200.6,296.1 200.6,291.2 197.5,289.6 194.2,291.0 191.0,290.7 190.0,287.2 189.2,279.0 187.5,276.4 181.7,274.0 178.1,275.7 169.0,274.0 169.6,261.9 167.0,256.9 169.7,255.1 168.9,250.0 171.3,246.1 172.8,239.0 170.8,233.5 166.0,231.0 165.1,227.5 166.4,222.3 149.8,221.9 146.4,211.5 149.0,211.4 148.9,207.5 147.2,204.9 146.8,199.8 141.8,197.1 136.3,197.2 132.7,194.6 126.9,192.9 123.5,189.5 113.8,188.0 104.4,180.1 105.0,174.1 104.0,170.6 104.9,163.9 93.6,165.5 89.0,168.8 81.4,172.4 79.5,175.1 75.0,175.3 68.6,174.6 63.7,176.1 59.8,175.1 60.4,161.5 53.3,166.8 45.6,166.6 42.3,161.8 36.6,161.3 38.4,157.4 33.6,152.0 30.0,144.0 32.3,142.3 32.3,138.6 37.5,136.0 36.6,131.2 38.9,128.1 39.5,123.9 49.4,117.8 56.5,116.1 57.6,114.8 65.5,115.2 69.3,90.7 69.6,86.8 68.2,81.7 64.4,78.5 64.4,72.0 69.3,70.5 71.0,71.4 71.3,68.0 66.2,67.1 66.1,61.5 83.0,61.7 85.9,58.6 88.3,61.5 90.0,66.7 91.6,65.6 96.4,70.3 103.1,69.8 104.8,67.0 111.2,65.0 114.8,63.5 115.8,59.7 122.0,57.2 121.5,55.3 114.2,54.5 113.0,48.9 113.3,42.9 109.4,40.6 111.1,39.8 117.5,40.9 124.4,43.2 126.9,41.0 133.1,39.7 142.8,36.3 145.9,32.9 144.8,30.4 149.3,30.0 151.3,32.1 150.2,36.0 153.2,37.3 155.1,41.5 152.7,44.6 151.4,52.2 153.6,56.7 154.2,60.9 159.5,65.1 163.8,65.5 164.7,63.7 167.5,63.4 171.4,61.8 174.2,59.4 179.0,60.2 181.1,59.9 185.8,60.6 186.6,58.8 185.1,57.0 186.0,54.4 189.5,55.2 193.6,54.3 198.6,56.2 202.3,58.0 205.0,55.6 207.0,56.0 208.1,58.5 212.3,57.8 215.6,54.5 218.3,47.9 223.4,39.7 226.3,39.3 228.5,44.2 233.3,59.8 238.0,61.3 238.2,67.5 231.7,74.8 234.4,77.5 249.7,78.9 250.0,87.9 256.6,82.0 267.5,85.2 281.9,90.7 286.1,95.9 284.7,100.8 294.7,98.1 311.6,102.8 324.5,102.5 337.3,109.8 348.4,119.8 355.1,122.4 362.5,122.8 365.6,125.6 368.6,137.0 370.0,142.4 366.6,157.1 362.1,162.9 349.9,175.4 344.4,185.5 338.0,193.2 335.8,193.4 333.4,199.9 334.0,216.7 331.6,230.4 330.7,236.3 328.0,239.8 326.4,251.8 317.6,263.4 316.2,272.6 309.2,276.5 307.1,281.8 297.7,281.8 284.1,285.3 278.0,289.2 268.3,291.8 258.1,298.9 250.8,307.8 249.5,314.5 251.0,319.4 249.3,328.4 247.4,332.8 241.3,337.7 231.7,353.4 224.1,360.5 218.2,364.6 214.3,373.1 208.5,378.2Z" />
    <path className="fs-map-route" pathLength="1" d="M151 104 Q199 70 255 90 T368 148 Q359 211 298 246 T246 300 Q199 288 186 211 T151 104" />
    {[[151,104],[255,90],[368,148],[298,246],[246,300],[186,211]].map(([x,y], i) => <g key={i} style={{ animationDelay: `${i}s` }} className="fs-map-unit"><circle cx={x} cy={y} r="12" className="fs-map-halo" /><circle cx={x} cy={y} r="4" className="fs-map-dot" /></g>)}
  </svg>;
}
function Hero({ onCTA }: { onCTA: () => void }) {
  return <section id="top" className="fs-hero relative overflow-hidden bg-brand-deep text-brand-foreground">
    <div className="fs-hero-grid mx-auto max-w-7xl px-6">
      <div className="fs-hero-copy">
        <p className="fs-hero-badge text-xs font-bold uppercase tracking-[0.2em] text-accent-amber">Operação terceirizada de Field Service</p>
        <h1 className="text-balance font-black tracking-tight">Suporte de TI presencial em todas as suas unidades.</h1>
        <p className="fs-hero-support text-brand-foreground/90">Uma operação coordenada, com SLA medido por unidade.</p>
        <button onClick={onCTA} className="fs-hero-cta inline-flex items-center justify-center gap-2 bg-accent-amber px-7 py-4 text-sm font-semibold uppercase tracking-wider text-brand-deep transition hover:bg-brand-foreground">Falar com especialista <span aria-hidden="true">↗</span></button>
      </div>
      <div className="fs-hero-map"><BrazilMap /></div>
      <ul className="fs-hero-points grid gap-3 text-sm text-brand-foreground/90">
        {[
          "Técnicos residentes ou volantes por região",
          "Equipes com experiência no seu setor",
          "Dashboard em tempo real da operação",
        ].map((text) => <li key={text} className="flex items-start gap-3"><span className="mt-1.5 size-2 shrink-0 rounded-full bg-accent-amber" /><span>{text}</span></li>)}
      </ul>
    </div>
  </section>;
}
function UnitsSelector({ onSelect }: { onSelect: (value: string) => void }) {
  return <section aria-label="Unidades da operação" className="bg-background py-8 md:py-10"><div className="mx-auto max-w-7xl px-6 md:flex md:items-center md:justify-between md:gap-6">
    <h2 className="mb-5 text-xl font-bold text-brand-deep md:mb-0 md:text-2xl">Quantas unidades você opera?</h2>
    <div className="grid grid-cols-4 gap-2 md:gap-3">{["1 à 4", "5 à 19", "20 à 49", "50 +"].map((value) => <button key={value} type="button" onClick={() => onSelect(value)} className="cursor-pointer border border-brand/30 px-2 py-4 text-sm font-bold text-brand-deep transition hover:bg-brand hover:text-brand-foreground md:px-7">{value}</button>)}</div>
  </div></section>;
}
function ProofNumbers() {
  return <section aria-label="Case Lojas Mel" className="bg-brand text-brand-foreground py-8 md:py-10"><div className="mx-auto max-w-7xl px-6">
    <h2 className="mb-6 text-2xl font-bold tracking-tight md:text-3xl">Um dos nossos muitos cases</h2>
    <div className="grid grid-cols-3 gap-4">{[{ v: "-40%", l: "Custo com suporte em campo" }, { v: "+5%", l: "SLA acima da meta contratual" }, { v: "96%", l: "Satisfação dos usuários" }].map((item) => <div key={item.v}><p className="text-4xl font-black tracking-tight text-accent-amber md:text-6xl">{item.v}</p><p className="mt-2 text-xs leading-relaxed md:text-sm">{item.l}</p></div>)}</div>
    <a href="#cases" onClick={(event) => scrollToSection(event, "cases")} className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-bold underline underline-offset-4"><span>Ver o case</span><span className="shrink-0" aria-hidden="true">↗</span></a>
  </div></section>;
}
function scrollToSection(event: MouseEvent<HTMLAnchorElement>, targetId: string) {
  const target = document.getElementById(targetId);
  if (!target) return;
  event.preventDefault();
  target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", `#${targetId}`);
}
function StickyMobile({ onCTA }: { onCTA: () => void }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    let io: IntersectionObserver | undefined;
    const connect = () => {
      io?.disconnect(); setVisible(false);
      if (!media.matches) return;
      const hero = document.getElementById("top");
      const contact = document.getElementById("contato");
      if (!hero || !contact) return;
      let pastHero = false, contactVisible = false;
      io = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.target === hero) pastHero = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
          if (entry.target === contact) contactVisible = entry.isIntersecting;
        }
        setVisible(pastHero && !contactVisible);
      });
      io.observe(hero); io.observe(contact);
    };
    connect(); media.addEventListener("change", connect);
    return () => { io?.disconnect(); media.removeEventListener("change", connect); };
  }, []);
  return visible ? <div className="fs-sticky fixed inset-x-0 bottom-0 z-50 border-t border-brand/20 bg-background px-4 pt-3 md:hidden"><button type="button" onClick={onCTA} className="w-full bg-brand py-4 text-sm font-bold text-brand-foreground">Falar com especialista</button></div> : null;
}

/* ---------- Lojas Mel proof strip ---------- */
function LojasMelStrip() {
  return (
    <section aria-label="Case Lojas Mel" className="bg-[#f7fafb] py-5">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-6 text-center">
        <p className="text-sm font-semibold text-brand-deep md:text-base">
          Lojas Mel: mais de 55 lojas atendidas, 40% menos custo com suporte em campo e SLA 5% acima da meta.
        </p>
      </div>
    </section>
  );
}

/* ---------- Clients (marquee) ---------- */
function Clients() {
  const enhanced = useContext(ConversionContext);
  // Logos are only requested once the strip approaches the viewport,
  // keeping them out of the initial page load.
  const { ref, inView } = useInViewOnce<HTMLDivElement>("200px");
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    if (!enhanced) return;
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(media.matches);
    update(); media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [enhanced]);
  const loop = inView && !(enhanced && mobile) ? [...CLIENT_LOGOS, ...CLIENT_LOGOS] : [];
  return (
    <section className="border-y border-foreground/10 bg-white py-16 overflow-hidden">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <p className="mb-10 text-center text-xs font-bold uppercase tracking-[0.25em] text-foreground/50">
            Alguns dos nossos clientes
          </p>
        </Reveal>
      </div>
      <div ref={ref} className="relative min-h-16">
        {enhanced && <div className="grid grid-cols-3 gap-x-5 gap-y-6 px-6 md:hidden">{CLIENT_LOGOS.slice(0, 12).map((logo, i) => <div key={i} className="flex h-12 items-center justify-center"><img src={logo.url} alt="" width="128" height="48" loading="lazy" decoding="async" className="max-h-10 w-full object-contain grayscale opacity-60" /></div>)}</div>}
        <div className={`${enhanced ? "hidden md:flex " : "flex "}marquee-track gap-16 w-max`}>
          {loop.map((logo, i) => (
            <div key={i} className="flex items-center justify-center h-16 w-32 flex-shrink-0">
              <img
                src={logo.url}
                alt=""
                loading="lazy"
                decoding="async"
                className={`max-h-12 max-w-full object-contain grayscale opacity-60${enhanced ? "" : " transition duration-300 hover:grayscale-0 hover:opacity-100"}`}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Section shortcuts ---------- */
function SectionShortcuts() {
  const scrollToSection = (event: MouseEvent<HTMLAnchorElement>, targetId: string) => {
    const target = document.getElementById(targetId);
    if (!target) return;
    event.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#${targetId}`);
  };

  return (
    <section aria-label="Atalhos da página" className="bg-white py-8 md:py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-4 px-6 sm:flex-row">
        <a
          href="#dor"
          onClick={(event) => scrollToSection(event, "dor")}
          className="inline-flex w-full items-center justify-center gap-2 border border-brand/30 px-7 py-4 text-sm font-semibold uppercase tracking-wider text-brand transition hover:border-brand hover:bg-brand hover:text-brand-foreground sm:w-auto"
        >
          Ver como funciona
        </a>
        <a
          href="#cases"
          onClick={(event) => scrollToSection(event, "cases")}
          className="inline-flex w-full items-center justify-center text-sm font-bold uppercase tracking-wider text-brand underline-offset-4 hover:underline sm:w-auto"
        >
          Ver o case
        </a>
      </div>
    </section>
  );
}

/* ---------- Pain Scenarios with selector ---------- */
export type SelectedPath = "interno" | "fornecedor" | null;

function PainScenarios({
  selected,
  onSelect,
  onCard,
}: {
  selected: SelectedPath;
  onCard?: (title: string) => void;
  onSelect: (key: Exclude<SelectedPath, null>) => void;
}) {
  const scenarios = [
    {
      key: "interno" as const,
      label: "TENHO SUPORTE INTERNO",
      cards: [
        { n: "01", title: "Deslocamento caro", text: "Técnico viajando é dinheiro parado. Deslocamento, diária e hora improdutiva pra atender uma loja a 300 km." },
        { n: "02", title: "Rollout que trava", text: "Cada unidade nova depende de TI no local antes da inauguração. Seu time não tem braço pra cobrir todos os endereços." },
        { n: "03", title: "Venda parada", text: "PDV fora do ar, rede caída, fila crescendo. E o técnico mais próximo está a horas dali." },
        { n: "04", title: "Sênior preso em campo", text: "Quem deveria estar em projeto está trocando peça e apagando incêndio em loja." },
      ],
    },
    {
      key: "fornecedor" as const,
      label: "TENHO UM FORNECEDOR",
      cards: [
        { n: "01", title: "SLA que não cumpre", text: "A matriz é bem atendida, a loja do interior espera 5 dias. Chamado aberto, resposta automática, sem ação." },
        { n: "02", title: "Cobertura de mentira", text: "O fornecedor diz que atende o Brasil, mas terceiriza o técnico e você não sabe quem entra na sua loja." },
        { n: "03", title: "Sem rastreabilidade", text: "Chamado fechado sem evidência. Causa raiz nunca tratada. Mesmo problema se repetindo." },
        { n: "04", title: "Relacionamento desgastado", text: "Reuniões viraram cobrança. Você gerencia o fornecedor em vez do seu negócio." },
      ],
    },
  ];
  const active = scenarios.find((s) => s.key === selected) ?? scenarios[0];

  return (
    <section id="dor" className="scroll-mt-20 bg-[#fafafa] py-24">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <h2 className="text-balance text-3xl font-black tracking-tight text-brand-deep md:text-5xl">
              Como funciona o seu suporte hoje?
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg text-foreground/70">
              Escolha o seu cenário pra ver o que costuma travar a operação.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <div className="mx-auto mb-14 flex max-w-xl flex-col gap-3 sm:flex-row sm:justify-center">
            {scenarios.map((s) => {
              const isActive = active?.key === s.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => onSelect(s.key)}
                  className={`btn-shine flex-1 px-6 py-4 text-center text-sm font-semibold uppercase tracking-wider transition ${
                    isActive
                      ? "border border-brand bg-brand text-brand-foreground"
                      : "border border-foreground/20 bg-white text-brand-deep hover:border-brand hover:text-brand"
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </Reveal>

        <p className="mb-6 text-xs font-bold uppercase tracking-[0.25em] text-foreground/45">
          Você pode estar reconhecendo alguns destes sinais.
        </p>
        <div
          key={active.key}
          className="fade-up grid gap-px bg-foreground/15 sm:grid-cols-2 lg:grid-cols-4"
        >
          {active.cards.map((c) => (
            <div key={c.n} role={onCard ? "button" : undefined} tabIndex={onCard ? 0 : undefined} onClick={onCard ? () => onCard(c.title) : undefined} onKeyDown={onCard ? (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onCard(c.title); } } : undefined} className={`card-hover flex h-full flex-col gap-4 bg-white p-8${onCard ? " cursor-pointer text-left" : ""}`}>
              <div className="text-xs font-bold tracking-wider text-accent-amber">{c.n}</div>
              <h3 className="text-lg font-bold leading-snug text-brand-deep">{c.title}</h3>
              <p className="text-sm leading-relaxed text-foreground/70">{c.text}</p>
              {onCard && <span className="mt-auto pt-4 text-xs font-semibold text-brand">Falar sobre isso <span aria-hidden="true">↗</span></span>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Pillars ---------- */
function Pillars({ onCTA, selected }: { onCTA: () => void; selected: SelectedPath }) {
  const defaultPillars = [
    {
      n: "01",
      title: "Cobertura geográfica real",
      text: "Técnicos posicionados por região, sem dependência de deslocamento longo. SLA medido por unidade, não pela média da conta.",
    },
    {
      n: "02",
      title: "Equipes especializadas por setor",
      text: "Hotelaria, saúde, varejo, farma, logística. O técnico que entra na sua loja conhece PDV; o que entra no seu hotel conhece a operação de recepção.",
    },
    {
      n: "03",
      title: "Rastreabilidade total",
      text: "Dashboard em tempo real com chamado, técnico, evidência e resultado por unidade.",
    },
    {
      n: "04",
      title: "Custo proporcional ao uso",
      text: "Paga pelo que usa. Escala no pico, enxuga na calmaria, sem técnico ocioso na folha.",
    },
  ];

  const internoPillars = [
    {
      n: "01",
      title: "Cobertura onde seu time não cobre",
      text: "Técnicos posicionados por região atendem as unidades distantes. Seu time interno foca nas operações críticas, sem deslocamento caro.",
    },
    {
      n: "02",
      title: "Rollout sem depender de headcount",
      text: "Novas unidades entram no ar com TI pronta. A Allied IT absorve o pico de expansão sem você precisar contratar.",
    },
    {
      n: "03",
      title: "Sênior de volta ao estratégico",
      text: "Quem deveria estar em projeto para de apagar incêndio em loja. O campo fica com a gente.",
    },
    {
      n: "04",
      title: "Custo proporcional ao volume",
      text: "Paga pelo que usa. Sem técnico ocioso na folha nos meses de baixo movimento.",
    },
  ];

  const variant =
    selected === "interno"
      ? {
          key: "interno",
          eyebrow: "Pra quem tem equipe interna",
          headline: "O que muda quando você para de depender só do seu time interno",
          sub: "Cobertura onde seu time não chega, custo só quando precisar e seu sênior de volta ao que importa.",
          pillars: internoPillars,
        }
      : selected === "fornecedor"
        ? {
            key: "fornecedor",
            eyebrow: "Pra quem já tem um fornecedor",
            headline: "O que muda quando você troca seu fornecedor pela Allied IT",
            sub: "SLA que chega na ponta, rastreabilidade real e cobertura sem pingue-pongue de responsabilidade.",
            pillars: defaultPillars,
          }
        : {
            key: "default",
            eyebrow: null as string | null,
            headline: "O que muda quando o Field Service é da Allied IT",
            sub: "Quatro coisas que mudam de patamar quando a operação é nossa.",
            pillars: defaultPillars,
          };

  return (
    <section id="solucao" className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div key={`head-${variant.key}`} className="fade-up mb-16 max-w-3xl">
          {variant.eyebrow && (
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-accent-amber">
              {variant.eyebrow}
            </p>
          )}
          <h2 className="text-3xl font-black tracking-tight text-brand-deep md:text-5xl">
            {variant.headline}
          </h2>
          <p className="mt-5 text-lg text-foreground/70">{variant.sub}</p>
        </div>

        <div
          key={`grid-${variant.key}`}
          className="fade-up grid gap-px bg-foreground/15 md:grid-cols-2 lg:grid-cols-4"
        >
          {variant.pillars.map((p) => (
            <div key={p.n} className="card-hover relative flex h-full flex-col gap-4 bg-white p-8">
              <span className="absolute left-8 top-0 h-[3px] w-12 bg-accent-amber" />
              <div className="text-xs font-bold tracking-wider text-accent-amber">{p.n}</div>
              <h3 className="text-lg font-bold leading-snug text-brand-deep">{p.title}</h3>
              <div className="h-px w-10 bg-foreground/20" />
              <p className="text-sm leading-relaxed text-foreground/70">{p.text}</p>
            </div>
          ))}
        </div>

        <Reveal>
          <div className="mt-12 flex justify-center">
            <button
              onClick={onCTA}
              className="btn-shine bg-brand px-8 py-4 text-sm font-bold uppercase tracking-wider text-brand-foreground transition hover:bg-brand-deep"
            >
              Falar com especialista
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Residente x Volante ---------- */
function ResidenteVolante({ onCTA }: { onCTA: () => void }) {
  const cards = [
    {
      tag: "Field residente",
      title: "Técnico fixo, todos os dias úteis, dentro da sua operação",
      text: "Pra matriz, centro de distribuição e unidade de alto volume. Quem opera ali já conhece a equipe, o parque e o ritmo.",
      icon: Building2,
    },
    {
      tag: "Field volante",
      title: "Técnicos girando entre as suas unidades conforme demanda e rota",
      text: "Pra rede de lojas, academias e hotéis onde o volume não justifica técnico fixo, mas a presença é crítica.",
      icon: MapPin,
    },
  ];
  return (
    <section id="modelos" className="bg-brand py-24 text-brand-foreground">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="mb-16 max-w-3xl">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-accent-amber">
              Residente ou volante. Sua operação decide.
            </p>
            <h2 className="text-3xl font-black tracking-tight text-white md:text-5xl">
              Técnico fixo onde o volume exige, volante onde não precisa
            </h2>
          </div>
        </Reveal>
        <div className="grid gap-px bg-white/15 md:grid-cols-2">
          {cards.map((c, idx) => (
            <Reveal key={c.tag} delay={idx * 0.08}>
              <div className="card-hover flex h-full flex-col gap-5 bg-brand p-10 transition hover:bg-brand-deep">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-white/30 text-white">
                  <c.icon className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-amber">
                  {c.tag}
                </p>
                <h3 className="text-xl font-bold leading-snug text-white md:text-2xl">
                  {c.title}
                </h3>
                <p className="text-white/80">{c.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <p className="mt-10 max-w-3xl text-lg text-white/85">
            Dá pra combinar os dois no mesmo contrato. E mudar o desenho quando a operação mudar.
          </p>
        </Reveal>
        <Reveal>
          <div className="mt-10 flex justify-center">
            <button
              onClick={onCTA}
              className="btn-shine inline-flex items-center gap-2 bg-white px-8 py-4 text-sm font-bold uppercase tracking-wider text-brand-deep transition hover:bg-white/90"
            >
              Falar com especialista
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Escopo ---------- */
function Escopo({ onCard }: { onCard?: (title: string) => void }) {
  const items = [
    {
      icon: Wrench,
      title: "Manutenção preventiva e corretiva",
      text: "Redes, servidores, computadores, PDVs e periféricos.",
    },
    {
      icon: Gauge,
      title: "Troca e instalação de equipamentos",
      text: "Hardware do cliente ou fornecido pela Allied IT.",
    },
    {
      icon: Building2,
      title: "Rollout de novas unidades",
      text: "TI pronta antes da inauguração, do cabeamento ao PDV.",
    },
    {
      icon: MapPin,
      title: "Cabeamento estruturado e infra física",
      text: "Projeto, passagem de cabo, Wi-Fi corporativo, CFTV.",
    },
    {
      icon: Users,
      title: "Smart hands",
      text: "Braço presencial pro seu time remoto, NOC ou Service Desk, seja da Allied IT ou não.",
    },
  ];
  return (
    <section id="servicos" className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="mb-16 max-w-5xl text-left">
            <h2 className="whitespace-nowrap text-2xl font-black tracking-tight text-brand-deep sm:text-3xl md:text-4xl lg:text-5xl">
              O que nosso time faz em campo
            </h2>
          </div>
        </Reveal>
        <div className="grid gap-px overflow-hidden bg-foreground/15 sm:grid-cols-2 lg:grid-cols-5">
          {items.map((it, i) => (
            <Reveal key={it.title} delay={i * 0.06}>
              <div role={onCard ? "button" : undefined} tabIndex={onCard ? 0 : undefined} onClick={onCard ? () => onCard(it.title) : undefined} onKeyDown={onCard ? (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onCard(it.title); } } : undefined} className={`card-hover flex h-full flex-col gap-4 bg-white p-8${onCard ? " cursor-pointer text-left" : ""}`}>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-brand/20 text-brand">
                  <it.icon className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <h3 className="text-lg font-bold leading-snug text-brand-deep">{it.title}</h3>
                <p className="text-sm leading-relaxed text-foreground/70">{it.text}</p>
                {onCard && <span className="mt-auto pt-4 text-xs font-semibold text-brand">Falar sobre isso <span aria-hidden="true">↗</span></span>}
              </div>
            </Reveal>
          ))}
        </div>

      </div>
    </section>
  );
}


/* ---------- Why Us ---------- */
function WhyUs({ onCTA }: { onCTA: () => void }) {
  const reasons = [
    { n: "01", title: "+7 anos operando Field em TI corporativa", text: "Operação madura, processos parametrizados, equipe que já viu de tudo." },
    { n: "02", title: "Especialização vertical real", text: "Hotelaria, saúde, varejo multi-unidade, farma, logística. Sabemos a particularidade de cada setor." },
    { n: "03", title: "Field integrado com NOC, SOC e Service Desk", text: "O monitoramento detecta, o remoto tria, o campo resolve. Um fornecedor só, sem pingue-pongue de responsabilidade." },
    { n: "04", title: "Crescemos com você", text: "Mais de 10 unidades de Louvre Hotels Group, 7 de Body Tech, multi-CNPJ na Mundial. Você expande, a gente acompanha." },
    { n: "05", title: "Foco no que não é seu core", text: "Você cuida do que faz a empresa única. A gente cuida da operação técnica." },
  ];
  return (
    <section className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="mb-16 max-w-5xl">
            <h2 className="text-3xl font-black tracking-tight text-brand-deep md:text-4xl lg:text-5xl">
              Empresas que não podem<br /> errar escolhem a Allied IT
            </h2>
            <p className="mt-5 text-lg text-foreground/70">
              Operação madura, especialização vertical e relação de longo prazo.
            </p>
          </div>
        </Reveal>
        <div className="grid border border-foreground/15 md:grid-cols-2 lg:grid-cols-3">
          {reasons.map((r, i) => (
            <Reveal key={r.n} delay={i * 0.06}>
              <div className="card-hover flex h-full flex-col bg-white p-8 border-foreground/15 md:[&:nth-child(odd)]:border-r lg:[&:nth-child(3n+1)]:border-r lg:[&:nth-child(3n+2)]:border-r lg:[&:nth-child(3n)]:border-r-0 [&:not(:last-child)]:border-b lg:[&:nth-child(-n+3)]:border-b">
                <div className="mb-6 text-xs font-bold tracking-wider text-accent-amber">{r.n}</div>
                <h3 className="mb-3 text-lg font-bold leading-snug text-brand-deep">{r.title}</h3>
                <p className="text-sm text-foreground/70 leading-relaxed">{r.text}</p>
              </div>
            </Reveal>
          ))}
          <Reveal delay={0.36}>
            <div className="flex h-full flex-col justify-center bg-brand p-8 text-brand-foreground">
              <h3 className="mb-4 text-lg font-bold leading-snug">Falar com especialista</h3>
              <button
                onClick={onCTA}
                className="inline-flex w-fit items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent-amber hover:text-white transition"
              >
                → Iniciar conversa
              </button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------- Featured Case ---------- */
function FeaturedCase({ onCTA }: { onCTA: () => void }) {
  return (
    <section id="cases" className="scroll-mt-20 bg-[#f7fafb] py-24">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="mb-16 max-w-3xl">
            <h2 className="text-3xl font-black tracking-tight text-brand-deep md:text-5xl leading-[1.1]">
              Centenas de unidades atendidas
            </h2>
            <p className="mt-5 text-lg text-foreground/70">
              O melhor termômetro não é o que falamos. É o tempo que cada cliente fica conosco.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <div className="grid border border-foreground/15 bg-white md:grid-cols-2">
            <div
              className="relative flex flex-col justify-between p-10 text-brand-foreground min-h-[460px]"
              style={{
                background:
                  "linear-gradient(135deg, #024558 0%, #026e8c 60%, #1a8aaa 100%)",
              }}
            >
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent-amber text-center">
                Case em destaque
              </p>
              <div className="flex flex-1 items-center justify-center">
                <img
                  src={lojasMelLogo.url}
                  alt="Lojas Mel"
                  className="h-28 w-auto md:h-36 object-contain"
                  style={{ filter: "brightness(0) invert(1)" }}
                  loading="lazy"

                />
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 text-[10px] font-bold uppercase tracking-wider text-white/80">
                <span>Varejo multi-unidade</span>
                <span className="text-accent-amber">·</span>
                <span>Microinformática e PDVs</span>
                <span className="text-accent-amber">·</span>
                <span>Field Services</span>
              </div>
            </div>

            <div className="flex flex-col justify-center p-10">
              <h3 className="text-2xl font-bold text-brand-deep md:text-3xl leading-tight">
                Field Services Allied IT: eficiência e economia para mais de 55 lojas
              </h3>
              <p className="mt-5 text-base text-foreground/75 leading-relaxed">
                O grupo Lojas Mel enfrentava altos custos com equipe própria, falhas frequentes em microinformática e PDVs e necessidade de atendimento ágil e padronizado em múltiplas localidades. A Allied IT assumiu a operação completa de Field Services em todo o Brasil, com modelo flexível, escalável e foco nos sistemas críticos do varejo.
              </p>

              <hr className="my-8 border-foreground/15" />

              <div className="grid grid-cols-3 gap-4">
                {[
                  { v: "-40%", l: "Custo com suporte em campo" },
                  { v: "+5%", l: "SLA acima da meta contratual" },
                  { v: "96%", l: "Satisfação dos usuários" },
                ].map((s) => (
                  <div key={s.l}>
                    <div className="text-3xl font-black text-brand-deep">{s.v}</div>
                    <div className="mt-2 text-[10px] font-bold uppercase tracking-wider text-foreground/55 leading-snug">
                      {s.l}
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={onCTA}
                className="btn-shine mt-10 w-fit bg-brand px-7 py-4 text-xs font-bold uppercase tracking-wider text-brand-foreground transition hover:bg-brand-deep"
              >
                Quero ser o próximo case
              </button>
            </div>
          </div>
        </Reveal>

        {/* Testimonials */}
        <div className="mt-12 grid gap-px bg-foreground/10 md:grid-cols-3">
          {[
            {
              quote:
                "Notamos uma economia de mais de 30% e um aumento de 50% na qualidade percebida dos nossos serviços. Essas mudanças foram fundamentais para o crescimento e sucesso da nossa empresa.",
              role: "CIO",
              company: "Apsen Farmacêutica",
              photo: "/__l5e/assets-v1/fc612926-a379-44a2-90e9-fd2c30c22b0a/fs-APSEN-2.jpg",
              objectPosition: "50% 35%",
            },
            {
              quote:
                "A operação melhorou significativamente com constante aumento de chamados atendidos aos usuários e elevação no nível de satisfação. Tem sido uma empresa que não mede esforços em atender com agilidade e qualidade.",
              role: "Gerente de TI",
              company: "HortiFruti Natural da Terra",
              photo: "/__l5e/assets-v1/2285ee16-59b5-43b0-9d92-7624db8d896f/fs-HortiFruti-2.jpeg",
              objectPosition: "50% 30%",
            },
            {
              quote:
                "Sempre fui atendido com muita rapidez e comprometimento com o resultado. Hoje, posso afirmar que essa parceria foi de grande sucesso para nós. Profissionais gabaritados, que nos atendem com muita dedicação.",
              role: "Gerente de TI",
              company: "Queijos Ipanema",
              photo: "/__l5e/assets-v1/291d3950-efca-45eb-9b1f-4c2e8fce3831/fs-Ipanema-2.jpg",
              objectPosition: "50% 30%",
            },
          ].map((t, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <figure className="flex h-full flex-col bg-white p-8">
                <Quote className="mb-5 h-5 w-5 text-accent-amber" />
                <blockquote className="flex-1 text-sm leading-relaxed text-foreground/80">
                  {t.quote}
                </blockquote>
                <hr className="my-6 border-foreground/15" />
                <figcaption className="flex items-center gap-3">
                  <img
                    src={t.photo}
                    alt={t.company}
                    className="h-11 w-11 flex-shrink-0 rounded-full object-cover"
                    style={{ objectPosition: t.objectPosition }}
                    loading="lazy"
                  />
                  <span className="flex flex-col">
                    <span className="text-sm font-semibold text-brand-deep">{t.role}</span>
                    <span className="text-xs text-foreground/55">{t.company}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const FIELD_SERVICE_FAQS = [
    {
      q: "Qual o tempo médio de resposta?",
      a: "Parametrizado por contrato e por unidade, conforme a criticidade. Incidente crítico tem prioridade de rota. O número exato é desenhado com você no escopo.",
    },
    {
      q: "Vocês levam peças de reposição ou o cliente fornece?",
      a: "Os dois modelos existem: equipamento do seu inventário ou fornecido pela Allied IT. Muda só o modelo financeiro.",
    },
    {
      q: "Preciso começar com todas as unidades ou posso testar em uma?",
      a: "Pode começar com um piloto em uma unidade ou uma região e expandir por degraus. A maioria dos clientes multi-unidade começou assim.",
    },
    {
      q: "Qual a diferença de custo entre técnico próprio e Field da Allied IT?",
      a: "Técnico próprio é custo fixo: salário, encargos, deslocamento e ociosidade. Field é proporcional ao uso. Em redes como a Lojas Mel a troca reduziu 40% do custo de suporte em campo.",
    },
    {
      q: "Vocês atendem 24h ou têm horário?",
      a: "Operação padrão em horário comercial, com plantão 24/7 disponível para missão crítica. Definimos junto o que faz sentido para o seu negócio.",
    },
    {
      q: "Qual o SLA garantido?",
      a: "Trabalhamos com SLAs contratuais por categoria de chamado, com multa em caso de descumprimento. O nível exato é definido conforme criticidade e cobertura.",
    },
    {
      q: "E se for um equipamento que vocês não conhecem?",
      a: "Mapeamos seu parque na fase de onboarding. Para equipamentos muito específicos, treinamos nossos técnicos com o fabricante ou trazemos um especialista do nosso pool.",
    },
    {
      q: "Como funciona o agendamento de preventiva?",
      a: "Cronograma definido em conjunto, com calendário compartilhado. Você aprova as janelas, a gente executa e registra tudo no dashboard.",
    },
  ];

function ContractAnswers() {
  const questions = ["Qual o tempo médio de resposta?", "Qual o SLA garantido?", "Vocês levam peças de reposição ou o cliente fornece?", "Vocês atendem 24h ou têm horário?"];
  return <section aria-label="Respostas sobre o contrato" className="border-y border-brand/15 bg-muted py-10"><div className="mx-auto grid max-w-7xl gap-8 px-6 md:grid-cols-4">{questions.map((question) => {
    const faq = FIELD_SERVICE_FAQS.find((item) => item.q === question);
    return faq ? <div key={faq.q}><h3 className="text-base font-bold text-brand-deep">{faq.q}</h3><p className="mt-3 text-sm leading-relaxed text-foreground/70">{faq.a}</p></div> : null;
  })}</div></section>;
}

/* ---------- FAQ ---------- */
function FAQ({ onCTA }: { onCTA: () => void }) {


  return (
    <section id="faq" className="bg-white py-24">
      <div className="mx-auto max-w-4xl px-6">
        <Reveal>
          <div className="mb-12">
            <h2 className="text-3xl font-black tracking-tight text-brand-deep md:text-5xl">
              Perguntas frequentes
            </h2>
          </div>
        </Reveal>
        <Reveal>
          <Accordion type="single" collapsible className="w-full">
            {FIELD_SERVICE_FAQS.map((f, i) => (
              <AccordionItem key={i} value={`item-${i}`} className="border-b border-foreground/15">
                <AccordionTrigger className="text-left text-base font-semibold text-brand-deep hover:no-underline">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-base leading-relaxed text-foreground/70">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
        <Reveal>
          <div className="mt-12 flex justify-center">
            <button
              onClick={onCTA}
              className="btn-shine border border-brand px-8 py-4 text-xs font-bold uppercase tracking-wider text-brand transition hover:bg-brand hover:text-brand-foreground"
            >
              Tirar dúvida com um especialista
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Final CTA ---------- */
function FinalCTA({ onCTA }: { onCTA: () => void }) {
  return (
    <section id="contato" className="bg-brand py-24 text-brand-foreground">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <Reveal>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-accent-amber">
            Próximo passo
          </p>
          <h2 className="text-3xl font-black tracking-tight md:text-5xl">
            Vamos conversar sobre sua operação de Field?
          </h2>
        </Reveal>
        <Reveal>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-white/80">
            Em 30 minutos a gente entende quantas unidades você tem, qual a frequência de chamados e mostra quanto você pode ganhar em eficiência e reduzir em custo.
          </p>
        </Reveal>
        <Reveal>
          <button
            onClick={onCTA}
            className="btn-shine mt-10 inline-flex items-center gap-2 bg-white px-8 py-4 text-sm font-bold uppercase tracking-wider text-brand-deep transition hover:bg-white/90"
          >
            Falar com especialista
          </button>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Footer ---------- */
function Footer() {
  return (
    <footer className="border-t border-foreground/10 bg-white py-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 text-xs text-foreground/60 md:flex-row">
        <p>© 2026 Allied IT. Todos os direitos reservados.</p>
        <p className="flex gap-4">
          <a href="/politica-de-privacidade" target="_blank" rel="noreferrer" className="hover:text-brand transition">Política de Privacidade</a>
          <a href="/termos-de-uso" target="_blank" rel="noreferrer" className="hover:text-brand transition">Termos e Condições</a>
        </p>
      </div>
    </footer>
  );
}

export function FieldServicePage() {
  const enhanced = useRouterState({ select: (state) => state.location.pathname === "/lp/field-service" });
  const [initialUnits, setInitialUnits] = useState<string | undefined>();
  const [open, setOpen] = useState(false);
  const [selectedPath, setSelectedPath] = useState<SelectedPath>("interno");
  const openModal = () => {
    setInitialUnits(undefined);
    pushDataLayer({ event: "cta_click", button_name: "primary_cta" });
    pushDataLayer({ event: "modal_open", modal_name: "lead_form" });
    setOpen(true);
  };

  const openSpecificModal = (buttonName: string, units?: string) => {
    pushDataLayer({ event: "cta_click", button_name: buttonName });
    pushDataLayer({ event: "modal_open", modal_name: "lead_form" });
    setInitialUnits(units);
    setOpen(true);
  };
  const openCard = (title: string) => openSpecificModal(`card_${title}`);
  useEffect(() => {
    captureUtms();
  }, []);

  return (
    <ConversionContext.Provider value={enhanced}>
    <div className={`${enhanced ? "fs-conversion " : ""}min-h-screen bg-white font-sans antialiased text-foreground`}>
      <Header />
      <main>
        {enhanced ? <Hero onCTA={openModal} /> : <LegacyHero onCTA={openModal} />}
        {enhanced && <UnitsSelector onSelect={(value) => openSpecificModal(`unidades_${value}`, value)} />}
        {enhanced && <ProofNumbers />}
        <Clients />
        {!enhanced && <LojasMelStrip />}
        {!enhanced && <SectionShortcuts />}
        <ResidenteVolante onCTA={openModal} />
        <PainScenarios selected={selectedPath} onSelect={setSelectedPath} {...(enhanced ? { onCard: openCard } : {})} />
        <Pillars onCTA={openModal} selected={selectedPath} />
        {enhanced && <ContractAnswers />}
        <Escopo {...(enhanced ? { onCard: openCard } : {})} />

        <WhyUs onCTA={openModal} />
        <FeaturedCase onCTA={openModal} />
        <FAQ onCTA={openModal} />
        <FinalCTA onCTA={openModal} />
      </main>
      <Footer />
      {enhanced && <StickyMobile onCTA={() => openSpecificModal("sticky_mobile")} />}
      <Suspense fallback={null}>
        <ContactModal compact={enhanced} open={open} onClose={() => setOpen(false)} initialUnits={initialUnits} />
      </Suspense>
    </div>
    </ConversionContext.Provider>
  );
}
