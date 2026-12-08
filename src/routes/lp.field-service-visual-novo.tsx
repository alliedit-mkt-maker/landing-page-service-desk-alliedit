import { createFileRoute } from "@tanstack/react-router";
import { FieldServicePage } from "@/components/lp-pages/field-service";
import { PUBLIC_ORIGIN } from "@/lib/site";
import visualStyles from "@/components/field-service/visual-test.css?url";

const title = "Field Service e manutenção de TI multi-unidade | Allied IT";
const description = "Manutenção e suporte de TI presencial em todas as suas unidades. Técnicos por região, SLA por unidade, custo proporcional ao uso. Fale com especialista.";
const social = "Manutenção e suporte de TI presencial nas suas unidades. SLA medido, custo pelo uso.";

export const Route = createFileRoute("/lp/field-service-visual-novo")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: title },
      { property: "og:description", content: social },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${PUBLIC_ORIGIN}/lp/field-service-visual-novo` },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: social },
    ],
    links: [
      { rel: "canonical", href: `${PUBLIC_ORIGIN}/lp/field-service` },
      { rel: "stylesheet", href: visualStyles },
    ],
  }),
  component: FieldServiceVisualTest,
});

function FieldServiceVisualTest() {
  return <div className="fs-visual-test"><FieldServicePage /></div>;
}