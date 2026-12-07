import { parseFragment, type DefaultTreeAdapterMap } from "parse5";

type Node = DefaultTreeAdapterMap["node"];
type Element = DefaultTreeAdapterMap["element"];
const excluded = new Set(["ul", "ol", "li", "blockquote", "table", "figure", "figcaption", "caption", "nav", "aside", "script", "style", "template"]);
function element(node: Node): node is Element { return "tagName" in node; }
function text(node: Node, skipFragmentLinks = false): string {
  if (node.nodeName === "#text" && "value" in node) return node.value;
  if (!element(node)) return "";
  if (skipFragmentLinks && node.tagName === "a" && node.attrs.some(a => a.name === "href" && a.value.includes("#"))) return "";
  return node.childNodes.map(child => text(child, skipFragmentLinks)).join("");
}
function formattedOnly(node: Element, tags: string[]) {
  const children = node.childNodes.filter(child => text(child).trim());
  return children.length > 0 && children.every(child => element(child) && tags.includes(child.tagName));
}
function followsImage(node: Element) {
  const siblings = node.parentNode?.childNodes ?? [];
  const before = siblings.slice(0, siblings.indexOf(node)).reverse();
  const previous = before.find(child => element(child) && (text(child).trim() || child.tagName === "img" || child.tagName === "figure" || child.childNodes.some(n => element(n) && n.tagName === "img")));
  return previous && element(previous) && (previous.tagName === "img" || previous.tagName === "figure" || previous.childNodes.some(n => element(n) && n.tagName === "img"));
}

/** Source offsets keep CMS bytes intact, including images, attributes and existing anchors. */
export function blogContactInsertionOffset(html: string): number | null {
  const tree = parseFragment(html, { sourceCodeLocationInfo: true });
  const paragraphs: Element[] = [];
  function walk(nodes: Node[]) {
    for (const node of nodes) {
      if (!element(node)) continue;
      if (excluded.has(node.tagName) || node.attrs.some(a => a.name === "hidden" || (a.name === "aria-hidden" && a.value === "true") ||
        (["id", "class", "role"].includes(a.name) && /(?:\btoc\b|table-of-contents|sumario|sumário|doc-toc|navigation|wp-caption)/i.test(a.value)))) continue;
      const paragraph = node.tagName === "p" || (node.tagName === "div" && node.attrs.some(a => a.name === "class" && /\belementor-widget-text-editor\b/.test(a.value)) &&
        !node.childNodes.some(child => element(child) && /^(?:p|div|h[1-6]|ul|ol|table|blockquote|figure)$/.test(child.tagName)));
      if (paragraph && /^(?:índice|indice|sumário|sumario|conteúdo|conteudo)\s*:?$/i.test(text(node).trim())) continue;
      if (paragraph && ((formattedOnly(node, ["strong", "b"]) && text(node).trim().split(/\s+/).length <= 20) || (formattedOnly(node, ["em", "i"]) && followsImage(node)))) continue;
      if (paragraph && text(node, true).replace(/[\s\u00a0\p{P}\p{S}]/gu, "").length > 0 && node.sourceCodeLocation?.endTag) paragraphs.push(node);
      else walk(node.childNodes);
    }
  }
  walk(tree.childNodes);
  return (paragraphs[2] ?? (paragraphs.length === 2 ? paragraphs[1] : undefined))?.sourceCodeLocation?.endOffset ?? null;
}

export function isBlogContactHref(href: string, slug: string, origin: string): boolean {
  try {
    const url = new URL(href, `${origin}/blog/${slug}`);
    return url.origin === new URL(origin).origin && url.pathname.replace(/\/$/, "") === `/blog/${slug}` && decodeURIComponent(url.hash) === "#fale-com-especialista";
  } catch { return false; }
}

export function blogSubmissionOrigin(origin: string, pathname: string) {
  const articleUrl = new URL(pathname, origin);
  return { formulario: "Blog", pagina: `${articleUrl.origin}${articleUrl.pathname}` };
}