import { PAGE_REDIRECTS, POST_REDIRECTS } from "@/lib/redirects";
// Endpoint único do WordPress headless. O domínio próprio devolve desafio
// anti-bot (403) para requisições feitas do servidor; o proxy oficial do
// WordPress.com responde normalmente.
export const WP_SITE_ID = "257102166";
export const WP_API_URL = `https://public-api.wordpress.com/wp/v2/sites/${WP_SITE_ID}`;
export const WP_REST_V1_URL = `https://public-api.wordpress.com/rest/v1.1/sites/${WP_SITE_ID}`;

export type WpPost = {
  id: number;
  slug: string;
  date: string;
  modified?: string;
  link: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  readingTimeMinutes?: number;
  categories: number[];
  _embedded?: {
    "wp:featuredmedia"?: { source_url?: string; alt_text?: string }[];
    "wp:term"?: { id: number; name: string; taxonomy: string }[][];
    author?: { name?: string }[];
  };
};

export type WpCategory = { id: number; name: string; count: number; slug: string };

export const POSTS_PER_PAGE = 9;

export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#8217;|&#39;|&rsquo;/g, "'")
    .replace(/&#8220;|&#8221;|&quot;/g, '"')
    .replace(/&#8230;|&hellip;/g, "…")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export function truncate(text: string, max = 160): string {
  if (text.length <= max) return text;
  return text.slice(0, max).replace(/\s+\S*$/, "") + "…";
}

export function formatDatePt(iso: string): string {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function featuredImage(post: WpPost): string | null {
  return post._embedded?.["wp:featuredmedia"]?.[0]?.source_url ?? null;
}

const MIGRATION_MODIFIED_DATES = new Set(["2026-09-29", "2026-09-30"]);

export function effectiveModifiedDate(post: Pick<WpPost, "date" | "modified">): string {
  const modified = post.modified || post.date;
  return MIGRATION_MODIFIED_DATES.has(modified.slice(0, 10)) ? post.date : modified;
}

export function authorName(post: WpPost): string {
  const name = post._embedded?.author?.[0]?.name;
  const clean = name ? stripHtml(name).trim() : "";
  return !clean || isOrganizationAuthor(clean) ? "Allied IT" : clean;
}

/** Autores do CMS que representam a própria empresa (ex.: agência "LabMídia"). */
export function isOrganizationAuthor(name: string): boolean {
  const n = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, "");
  return n === "labmidia" || n === "alliedit";
}

// ~200 palavras por minuto, mínimo de 1 minuto.
export function readingTime(post: WpPost): number {
  if (post.readingTimeMinutes) return post.readingTimeMinutes;
  const html = post.content?.rendered || post.excerpt.rendered;
  const visibleHtml = html
    .replace(/<!--[^]*?-->/g, " ")
    .replace(/<(script|style|template|noscript)\b[^>]*>[^]*?<\/\1\s*>/gi, " ");
  const text = stripHtml(visibleHtml).replace(/(?:https?:\/\/|www\.)\S+/gi, " ");
  const words = text.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
  return Math.max(1, Math.ceil(words / 200));
}

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export function formatDateShortPt(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${String(d.getDate()).padStart(2, "0")} ${MESES[d.getMonth()]} ${d.getFullYear()}`;
}

export function primaryCategory(post: WpPost): string | null {
  const terms = post._embedded?.["wp:term"] ?? [];
  for (const group of terms) {
    const cat = group?.find((t) => t.taxonomy === "category" && t.name !== "Sem categoria");
    if (cat) return cat.name;
  }
  return null;
}

// Cache-buster por minuto: fura cache de edge sem perder o benefício do cache.
function cacheBuster(): string {
  return String(Math.floor(Date.now() / 60_000));
}

export async function wpFetch(path: string): Promise<Response> {
  const sep = path.includes("?") ? "&" : "?";
  const res = await fetch(`${WP_API_URL}${path}${sep}_cb=${cacheBuster()}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`WordPress respondeu ${res.status}`);
  return res;
}

// ---------- Helpers puros ----------

export function truncateAtWord(text: string, max = 120): string {
  const clean = text.trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.-]+$/, "") + "…";
}

const DANGLING = new Set([
  "e", "ou", "de", "da", "do", "das", "dos", "para", "pra", "que", "com", "sem",
  "em", "no", "na", "o", "a", "os", "as", "um", "uma", "ao", "à", "por", "se",
  "como", "mas",
]);

function dropDanglingConnector(text: string): string {
  let out = text.replace(/[\s,;:.-]+$/, "");
  for (;;) {
    const m = /(?:^|\s)([^\s]+)$/.exec(out);
    if (!m) break;
    const word = m[1].toLowerCase().replace(/[^\p{L}]/gu, "");
    if (!DANGLING.has(word)) break;
    out = out.slice(0, out.length - m[1].length).replace(/[\s,;:.-]+$/, "");
  }
  return out;
}

export function socialDescription(text: string, max = 80): string {
  const clean = text.trim();
  if (clean.length <= max) return clean;
  const window = clean.slice(0, max);

  const sentence = /[.!?](?=[^.!?]*$)/.exec(window);
  if (sentence && sentence.index > 20) {
    return window.slice(0, sentence.index + 1);
  }

  const clauseIdx = Math.max(window.lastIndexOf(","), window.lastIndexOf(";"));
  if (clauseIdx > 20) {
    return dropDanglingConnector(window.slice(0, clauseIdx));
  }

  return dropDanglingConnector(truncateAtWord(window, max).replace(/…$/, ""));
}

export function seoTitle(plainTitle: string): string {
  const withBrand = `${plainTitle} | Allied IT`;
  return withBrand.length <= 65 ? withBrand : plainTitle;
}

export function seoDescription(excerptHtml: string, contentHtml: string): string {
  let text = stripHtml(excerptHtml)
    .replace(/^(?:(?:Índice|Sumário|Introdução|Conteúdo)\s*[:.-]?\s*)+/i, "")
    .trim();
  if (text.length < 90) {
    const paragraphs = (contentHtml.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi) ?? [])
      .map((p) => stripHtml(p))
      .filter((p) => p.length >= 40);
    if (paragraphs[0]) text = paragraphs[0];
  }
  return truncateAtWord(text, 120);
}

function normalizeTitleKey(title: string): string {
  return stripHtml(title)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Mantém a cópia mais ANTIGA de cada título (o CMS tem centenas de duplicatas).
export function dedupeByTitle<T extends { title: { rendered: string }; date: string }>(
  posts: T[],
): T[] {
  const best = new Map<string, T>();
  for (const post of posts) {
    const key = normalizeTitleKey(post.title.rendered);
    const current = best.get(key);
    if (!current || new Date(post.date).getTime() < new Date(current.date).getTime()) {
      best.set(key, post);
    }
  }
  const kept = new Set(best.values());
  return posts.filter((p) => kept.has(p));
}

// Sanitização pura, sem DOM: roda no Worker e no primeiro render do cliente,
// garantindo HTML idêntico nos dois lados (hidratação sem erro).
export function lightSanitize(html: string): string {
  return html
    .replace(/<(script|style|iframe|object|embed|form)\b[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<(script|style|iframe|object|embed|form)\b[^>]*\/?>/gi, "")
    .replace(/\son[a-z-]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s(?:href|src)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*'|javascript:[^\s>]*)/gi, "");
}

// Reduz o post ao que os cards da listagem usam, para não serializar o
// conteúdo inteiro no HTML da página.
export function slimPost(post: WpPost): WpPost {
  const media = post._embedded?.["wp:featuredmedia"]?.[0];
  const terms = (post._embedded?.["wp:term"] ?? [])
    .map((group) =>
      (group ?? [])
        .filter((t) => t.taxonomy === "category")
        .map((t) => ({ id: t.id, name: t.name, taxonomy: t.taxonomy })),
    )
    .filter((group) => group.length > 0);
  const author = post._embedded?.author?.[0]?.name;

  return {
    id: post.id,
    slug: post.slug,
    date: post.date,
    modified: post.modified,
    link: post.link,
    title: { rendered: post.title.rendered },
    excerpt: { rendered: post.excerpt.rendered },
    content: { rendered: "" },
    readingTimeMinutes: readingTime(post),
    categories: post.categories,
    _embedded: {
      ...(media
        ? { "wp:featuredmedia": [{ source_url: media.source_url, alt_text: media.alt_text }] }
        : {}),
      ...(terms.length ? { "wp:term": terms } : {}),
      ...(author ? { author: [{ name: author }] } : {}),
    },
  };
}

const SITE_PATHS = new Set([
  "contato",
  "sobre",
  "blog",
  "produtos",
  "politica-de-privacidade",
  "termos-de-uso",
]);

function resolveInternalPath(path: string): string {
  if (!path) return "/";
  if (Object.prototype.hasOwnProperty.call(POST_REDIRECTS, path)) return `/blog/${POST_REDIRECTS[path]}`;
  if (Object.prototype.hasOwnProperty.call(PAGE_REDIRECTS, path)) return PAGE_REDIRECTS[path];
  if (SITE_PATHS.has(path)) return `/${path}`;
  return `/blog/${path}`;
}

export function normalizeInternalLinks(html: string): string {
  return fixArticleMarkup(html).replace(
    /href=("|')https?:\/\/(?:www\.|cms\.)?alliedit\.com\.br(\/[^"'?#]*)?([?#][^"']*)?\1/gi,
    (m, q: string, rawPath: string | undefined, suffix: string | undefined) => {
      const path = (rawPath ?? "").replace(/^\/+|\/+$/g, "");
      if (/^wp-(content|includes)(\/|$)/i.test(path)) return m;
      return `href=${q}${resolveInternalPath(path)}${suffix ?? ""}${q}`;
    },
  );
}

// ---------- SEO (Rank Math via REST v1.1) ----------

export type WpPostSeo = {
  rank_math_title?: string;
  rank_math_description?: string;
  rank_math_facebook_description?: string;
};

export const RANKMATH_HEAD_URL = "https://cms.alliedit.com.br/wp-json/rankmath/v1/getHead";

function decodeEntities(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .trim();
}

function readMeta(head: string, attr: "name" | "property", key: string): string | undefined {
  const tags = head.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    const k = new RegExp(`\\s${attr}\\s*=\\s*("|')${key.replace(/[.:]/g, "\\$&")}\\1`, "i");
    if (!k.test(tag)) continue;
    const c = /\scontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(tag);
    const v = c ? decodeEntities(c[1] ?? c[2] ?? "") : "";
    if (v) return v;
  }
  return undefined;
}

export async function fetchRankMathHead(
  slug: string,
): Promise<{ status: number | null; description?: string; social?: string }> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 3000);
  try {
    const target = `https://cms.alliedit.com.br/${encodeURIComponent(slug)}/`;
    const res = await fetch(
      `${RANKMATH_HEAD_URL}?url=${encodeURIComponent(target)}&_cb=${cacheBuster()}`,
      { headers: { Accept: "application/json" }, signal: ctrl.signal },
    );
    if (res.status !== 200) return { status: res.status };
    const data = (await res.json().catch(() => null)) as { success?: boolean; head?: string } | null;
    if (!data?.success || typeof data.head !== "string") return { status: res.status };
    return {
      status: res.status,
      description: readMeta(data.head, "name", "description"),
      social: readMeta(data.head, "property", "og:description"),
    };
  } catch {
    return { status: null };
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchPostSeo(slug: string): Promise<WpPostSeo> {
  // Título segue vindo da v1.1 (lógica de hoje); descrições priorizam o getHead.
  const [rm, legacy] = await Promise.all([fetchRankMathHead(slug), fetchPostSeoV11(slug)]);
  return {
    rank_math_title: legacy.rank_math_title,
    rank_math_description: rm.description || legacy.rank_math_description,
    rank_math_facebook_description: rm.social || legacy.rank_math_facebook_description,
  };
}

async function fetchPostSeoV11(slug: string): Promise<WpPostSeo> {
  try {
    const res = await fetch(
      `${WP_REST_V1_URL}/posts/slug:${encodeURIComponent(slug)}?fields=ID,metadata&_cb=${cacheBuster()}`,
      { headers: { Accept: "application/json" } },
    );
    if (!res.ok) return {};
    const data = (await res.json()) as { metadata?: { key: string; value: unknown }[] };
    const meta = data.metadata ?? [];
    const read = (key: string): string | undefined => {
      const found = meta.find((m) => m.key === key);
      const value = typeof found?.value === "string" ? found.value.trim() : "";
      return value ? value : undefined;
    };
    const title = read("rank_math_title");
    return {
      rank_math_title: title && !title.includes("%") ? title : undefined,
      rank_math_description: read("rank_math_description"),
      rank_math_facebook_description: read("rank_math_facebook_description"),
    };
  } catch {
    return {};
  }
}

export async function fetchAllPosts(): Promise<{ posts: WpPost[]; total: number }> {
  const perPage = 100;
  const all: WpPost[] = [];
  let total = 0;
  for (let page = 1; page <= 100; page += 1) {
    const res = await wpFetch(
      `/posts?per_page=${perPage}&page=${page}&orderby=id&order=asc&status=publish&_fields=id,slug,date,modified,title`,
    );
    if (page === 1) total = Number(res.headers.get("X-WP-Total") ?? "0") || 0;
    const chunk = (await res.json()) as WpPost[];
    all.push(...chunk);
    if (chunk.length < perPage) break;
  }
  return { posts: all, total };
}

export async function fetchPosts(params: { page: number; categoryId: number | null }): Promise<{
  posts: WpPost[];
  totalPages: number;
}> {
  const query = new URLSearchParams({
    _embed: "1",
    per_page: String(POSTS_PER_PAGE),
    page: String(params.page),
  });
  if (params.categoryId) query.set("categories", String(params.categoryId));
  const res = await wpFetch(`/posts?${query.toString()}`);
  const posts = (await res.json()) as WpPost[];
  const totalPages = Number(res.headers.get("X-WP-TotalPages") ?? "1") || 1;
  return { posts, totalPages };
}

type ArchiveEntry = Pick<WpPost, "id" | "title" | "date">;
const ARCHIVE_INDEX_TTL_MS = 5 * 60_000;
const ARCHIVE_CACHE_LIMIT = 32;
const archiveIndexes = new Map<number | null, { posts: ArchiveEntry[]; expiresAt: number }>();
const archiveRequests = new Map<number | null, Promise<ArchiveEntry[]>>();

// Archive-only deadlines include response-body parsing. Other readers and SEO
// retain their existing cache-buster and request behavior.
async function archiveJson(path: string, signal?: AbortSignal): Promise<{ data: unknown; headers: Headers }> {
  const deadline = AbortSignal.timeout(10_000);
  const response = await fetch(`${WP_API_URL}${path}&_cb=${cacheBuster()}`, {
    headers: { Accept: "application/json" },
    signal: signal ? AbortSignal.any([signal, deadline]) : deadline,
  });
  if (!response.ok) throw new Error(`WordPress respondeu ${response.status}`);
  return { data: await response.json(), headers: response.headers };
}

function isArchiveEntry(value: unknown): value is ArchiveEntry {
  if (!value || typeof value !== "object") return false;
  const post = value as Partial<ArchiveEntry>;
  return Number.isInteger(post.id) && typeof post.date === "string"
    && Number.isFinite(Date.parse(post.date)) && typeof post.title?.rendered === "string";
}

async function loadArchiveIndex(categoryId: number | null): Promise<ArchiveEntry[]> {
  const all: ArchiveEntry[] = [];
  const signal = AbortSignal.timeout(20_000);
  for (let page = 1; page <= 100; page += 1) {
    const query = new URLSearchParams({ per_page: "100", page: String(page), _fields: "id,title,date" });
    if (categoryId) query.set("categories", String(categoryId));
    const { data, headers } = await archiveJson(`/posts?${query}`, signal);
    if (!Array.isArray(data) || !data.every(isArchiveEntry)) {
      throw new Error("WordPress retornou um índice de artigos inválido");
    }
    all.push(...data);
    const pages = Number(headers.get("X-WP-TotalPages"));
    if (data.length < 100 || (pages > 0 && page >= pages)) return dedupeByTitle(all);
  }
  throw new Error("O índice WordPress excedeu o limite de paginação");
}

async function archiveIndex(categoryId: number | null): Promise<ArchiveEntry[]> {
  const cached = archiveIndexes.get(categoryId);
  if (cached && cached.expiresAt > Date.now()) return cached.posts;
  archiveIndexes.delete(categoryId);
  const pending = archiveRequests.get(categoryId);
  if (pending) return pending;
  const request = loadArchiveIndex(categoryId).then((posts) => {
    // Bounded per-isolate public metadata cache; never cache rejected requests.
    if (archiveIndexes.size >= ARCHIVE_CACHE_LIMIT) {
      const oldest = archiveIndexes.keys().next();
      if (!oldest.done) archiveIndexes.delete(oldest.value);
    }
    archiveIndexes.set(categoryId, { posts, expiresAt: Date.now() + ARCHIVE_INDEX_TTL_MS });
    return posts;
  }).finally(() => archiveRequests.delete(categoryId));
  archiveRequests.set(categoryId, request);
  return request;
}

export async function fetchArchivePage(params: {
  page: number;
  categoryId: number | null;
}): Promise<{ posts: WpPost[]; totalPages: number }> {
  const unique = await archiveIndex(params.categoryId);
  const totalPages = Math.max(1, Math.ceil(unique.length / POSTS_PER_PAGE));
  const start = (params.page - 1) * POSTS_PER_PAGE;
  const selected = unique.slice(start, start + POSTS_PER_PAGE);
  if (!selected.length) return { posts: [], totalPages };
  const query = new URLSearchParams({
    include: selected.map((post) => post.id).join(","),
    per_page: String(POSTS_PER_PAGE),
    _embed: "author,wp:featuredmedia,wp:term",
    _fields: "id,slug,date,modified,link,title,excerpt,content,categories,_links,_embedded",
  });
  const { data } = await archiveJson(`/posts?${query}`);
  if (!Array.isArray(data) || !data.every((post: unknown) => {
    if (!isArchiveEntry(post)) return false;
    const card = post as Partial<WpPost>;
    return typeof card.slug === "string" && typeof card.link === "string"
      && typeof card.content?.rendered === "string" && typeof card.excerpt?.rendered === "string"
      && Array.isArray(card.categories);
  })) throw new Error("WordPress retornou dados de artigos inválidos");
  const byId = new Map((data as WpPost[]).map((post) => [post.id, post]));
  const posts = selected.map(({ id }) => {
    const post = byId.get(id);
    if (!post) {
      // A deletion/publication change between index and details must not leave
      // a broken cached catalogue for five minutes. Retry on the next request.
      archiveIndexes.delete(params.categoryId);
      throw new Error(`Artigo ${id} indisponível no WordPress; tente novamente`);
    }
    return post;
  });
  return { posts, totalPages };
}

export async function fetchCategories(archiveDeadline = false): Promise<WpCategory[]> {
  const path = "/categories?per_page=100&orderby=count&order=desc";
  const data = archiveDeadline
    ? (await archiveJson(path)).data
    : await (await wpFetch(path)).json();
  if (!Array.isArray(data)) throw new Error("WordPress retornou categorias inválidas");
  const cats = data as WpCategory[];
  return cats.filter((c) => c.count > 0 && c.slug !== "sem-categoria");
}

export async function fetchPostBySlug(slug: string): Promise<WpPost | null> {
  const res = await wpFetch(`/posts?slug=${encodeURIComponent(slug)}&_embed=1`);
  const posts = (await res.json()) as WpPost[];
  return posts[0] ?? null;
}

// Sumário apontando para ferramentas de redação externas -> âncora interna;
// tabelas envoltas em contêiner com rolagem horizontal própria.
// Imagens migradas: o src aponta para o caminho antigo (404), mas o arquivo
// real está em data-orig-file, no mesmo CMS. Usa o arquivo real quando existir.
function fixImageSources(html: string): string {
  return html.replace(/<img\b[^>]*>/gi, (tag) => {
    const orig = /\sdata-orig-file\s*=\s*("|')(https:\/\/(?:i[0-3]\.wp\.com\/)?cms\.alliedit\.com\.br\/wp-content\/[^"']+)\1/i.exec(tag);
    if (!orig) return tag;
    const url = orig[2];
    const withSrc = /\ssrc\s*=\s*("|')[^"']*\1/i.test(tag)
      ? tag.replace(/\ssrc\s*=\s*("|')[^"']*\1/i, ` src="${url}"`)
      : tag.replace(/^<img\b/i, `<img src="${url}"`);
    return withSrc.replace(/\s(?:srcset|sizes)\s*=\s*("|')[^"']*\1/gi, "");
  });
}

function fixArticleMarkup(html: string): string {
  return fixImageSources(html)
    .replace(/<h([12])\b[^>]*>(?:\s|&nbsp;|&#160;|\u00a0)*<\/h\1\s*>/gi, "")
    .replace(
      /href=("|')https?:\/\/(?:redacao\.labmidia\.com\.br|[a-z0-9-]+\.vercel\.app)[^"'#]*(#[^"']+)\1/gi,
      (_m, q: string, hash: string) => `href=${q}${hash}${q}`,
    )
    .replace(/<table\b/gi, '<div class="site-table-wrap"><table')
    .replace(/<\/table>/gi, "</table></div>");
}
