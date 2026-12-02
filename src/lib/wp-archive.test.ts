import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { dedupeByTitle, fetchArchivePage, readingTime, slimPost, authorName, featuredImage, primaryCategory, type WpPost } from "./wp";
import { loadBlogListing } from "./blog-listing";
import { searchArticles } from "./blog-search";

function post(id: number, title = `Artigo ${id}`, date = `2026-01-${String((id % 28) + 1).padStart(2, "0")}T12:00:00`): WpPost {
  return { id, title: { rendered: title }, date, slug: `artigo-${id}`, modified: date,
    link: `https://cms.alliedit.com.br/artigo-${id}/`, excerpt: { rendered: "Resumo" },
    content: { rendered: `<p>${"palavra ".repeat(601)}</p><script>${"ignorar ".repeat(900)}</script>` },
    categories: [7001], _embedded: { author: [{ name: "Autora real" }],
      "wp:featuredmedia": [{ source_url: "https://cms.alliedit.com.br/wp-content/image.jpg", alt_text: "Imagem real" }],
      "wp:term": [[{ id: 7001, name: "TI", taxonomy: "category" }]] } };
}
const response = (body: unknown, pages?: number) => new Response(JSON.stringify(body), {
  headers: pages ? { "X-WP-TotalPages": String(pages) } : {},
});

describe("WordPress archive equivalence and scoped cache", () => {
  test("preserves API order, oldest normalized title, ties, categories and nine-card pagination across index pages", async () => {
    const originalFetch = globalThis.fetch;
    const calls: URL[] = [];
    const all = Array.from({ length: 105 }, (_, i) => post(105 - i));
    all[0] = post(105, "<b>Solução &amp; TI!</b>", "2026-04-01T00:00:00");
    all[100] = post(5, "solucao &amp; ti", "2025-01-01T00:00:00");
    all[101] = post(4, "Empate", "2025-01-02T00:00:00");
    all[102] = post(3, "EMPATE!", "2025-01-02T00:00:00");
    const filtered = [all[0], post(999, "Outro")].filter((p): p is WpPost => Boolean(p));
    globalThis.fetch = (async (input) => {
      const url = new URL(String(input)); calls.push(url);
      assert.equal(url.origin, "https://public-api.wordpress.com");
      assert.ok(url.searchParams.has("_cb"));
      const dataset = url.searchParams.get("categories") === "7002" ? filtered : all;
      const include = url.searchParams.get("include");
      if (include) {
        assert.equal(include.split(",").length <= 9, true);
        assert.equal(url.searchParams.get("_embed"), "author,wp:featuredmedia,wp:term");
        const ids = include.split(",").map(Number);
        return response([...all, ...filtered].filter((p, i, arr) => ids.includes(p.id) && arr.findIndex(v => v.id === p.id) === i).reverse());
      }
      assert.equal(url.searchParams.get("_fields"), "id,title,date");
      assert.equal(url.searchParams.has("_embed"), false);
      const page = Number(url.searchParams.get("page"));
      return response(dataset.slice((page - 1) * 100, page * 100).map(({ id, title, date }) => ({ id, title, date })), Math.ceil(dataset.length / 100));
    }) as typeof fetch;
    try {
      const expected = dedupeByTitle(all);
      for (let page = 1; page <= Math.ceil(expected.length / 9); page++) {
        const result = await fetchArchivePage({ page, categoryId: 7001 });
        assert.deepEqual(result.posts, expected.slice((page - 1) * 9, page * 9));
        assert.equal(result.totalPages, Math.ceil(expected.length / 9));
      }
      assert.equal(calls.filter(u => !u.searchParams.has("include")).length, 2);
      const category = await fetchArchivePage({ page: 1, categoryId: 7002 });
      assert.deepEqual(category.posts, dedupeByTitle(filtered));
      assert.equal(category.posts[0]?.id, 105); // older duplicate outside category must not win
      assert.equal(category.totalPages, 1);
      const outside = await fetchArchivePage({ page: 100, categoryId: 7001 });
      assert.deepEqual(outside.posts, []);
      assert.equal(outside.totalPages, Math.ceil(expected.length / 9));
    } finally { globalThis.fetch = originalFetch; }
  });

  test("full selected content preserves reading time, author, image and category before slimming", () => {
    const full = post(1);
    assert.equal(readingTime(full), 4);
    const slim = slimPost(full);
    assert.equal(readingTime(slim), 4);
    assert.equal(slim.content.rendered, "");
    assert.equal(authorName(slim), "Autora real");
    assert.equal(featuredImage(slim), "https://cms.alliedit.com.br/wp-content/image.jpg");
    assert.equal(primaryCategory(slim), "TI");
    assert.equal(slim._embedded?.["wp:featuredmedia"]?.[0]?.alt_text, "Imagem real");
  });

  test("concurrent requests share index, refresh at five minutes, and do not cache card content", async () => {
    const originalFetch = globalThis.fetch, originalNow = Date.now;
    let now = originalNow(), indexCalls = 0, detailCalls = 0;
    let current = post(1);
    Date.now = () => now;
    globalThis.fetch = (async (input) => {
      const url = new URL(String(input));
      if (url.searchParams.has("include")) { detailCalls++; return response([current]); }
      indexCalls++;
      await new Promise(resolve => setTimeout(resolve, 5));
      return response([{ id: current.id, title: current.title, date: current.date }]);
    }) as typeof fetch;
    try {
      await Promise.all(Array.from({ length: 4 }, () => fetchArchivePage({ page: 1, categoryId: 7003 })));
      assert.equal(indexCalls, 1); assert.equal(detailCalls, 4);
      now += 299_999;
      current = { ...current, content: { rendered: "Conteúdo atualizado" } };
      assert.equal((await fetchArchivePage({ page: 1, categoryId: 7003 })).posts[0]?.content.rendered, "Conteúdo atualizado");
      assert.equal(indexCalls, 1);
      now += 1; current = post(2);
      assert.equal((await fetchArchivePage({ page: 1, categoryId: 7003 })).posts[0]?.id, 2);
      assert.equal(indexCalls, 2);
    } finally { globalThis.fetch = originalFetch; Date.now = originalNow; }
  });

  test("rejects upstream errors, malformed and incomplete results; retries without cached error or false empty catalogue", async () => {
    const originalFetch = globalThis.fetch;
    let mode: "http" | "bad" | "missing" | "good" = "http", indexCalls = 0;
    globalThis.fetch = (async (input) => {
      const url = new URL(String(input));
      if (mode === "http") return new Response("Falha", { status: 503 });
      if (mode === "bad") return response({ invalid: true });
      if (url.searchParams.has("include")) return response(mode === "missing" ? [] : [post(1)]);
      indexCalls++; return response([{ id: 1, title: post(1).title, date: post(1).date }]);
    }) as typeof fetch;
    try {
      await assert.rejects(fetchArchivePage({ page: 1, categoryId: 7004 }), /503/);
      mode = "bad"; await assert.rejects(fetchArchivePage({ page: 1, categoryId: 7004 }), /inválido/);
      mode = "missing"; await assert.rejects(fetchArchivePage({ page: 1, categoryId: 7004 }), /indisponível/);
      mode = "good"; assert.equal((await fetchArchivePage({ page: 1, categoryId: 7004 })).posts.length, 1);
      assert.equal(indexCalls, 2);
    } finally { globalThis.fetch = originalFetch; }
  });

  test("real empty index is allowed, HTTP 400 is not converted to a catalogue or a false 404", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async (input) => String(input).includes("/categories?")
      ? response([{ id: 7010, name: "TI", slug: "ti", count: 1 }])
      : new Response("Falha", { status: 400 })) as typeof fetch;
    try {
      await assert.rejects(loadBlogListing(1, "ti"), error => error instanceof Error && /400/.test(error.message));
      globalThis.fetch = (async () => response([])) as typeof fetch;
      assert.deepEqual(await fetchArchivePage({ page: 1, categoryId: 7005 }), { posts: [], totalPages: 1 });
    } finally { globalThis.fetch = originalFetch; }
  });

  test("ten-second archive request deadline aborts stalled upstream and permits retry", { timeout: 20_000 }, async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async (_input, init) => new Promise((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => reject(init.signal?.reason), { once: true });
    })) as typeof fetch;
    try {
      const start = Date.now();
      await assert.rejects(fetchArchivePage({ page: 1, categoryId: 7006 }));
      assert.ok(Date.now() - start >= 9_900);
      assert.ok(Date.now() - start < 12_000);
      globalThis.fetch = (async () => response([])) as typeof fetch;
      assert.deepEqual(await fetchArchivePage({ page: 1, categoryId: 7006 }), { posts: [], totalPages: 1 });
    } finally { globalThis.fetch = originalFetch; }
  });

  test("existing search still finds content-only matches and keeps title score/date order", () => {
    const older = post(1, "Cloud", "2025-01-01"), newer = post(2, "Cloud", "2026-01-01"), body = post(3, "Outro", "2026-02-01");
    const entries = [body, older, newer].map(p => ({ post: p, title: p.title.rendered.toLowerCase(), text: "cloud texto integral exclusivo" }));
    assert.deepEqual(searchArticles(entries, "cloud").map(p => p.id), [2, 1, 3]);
    assert.deepEqual(searchArticles(entries, "integral exclusivo").map(p => p.id), [3, 2, 1]);
  });
});
