import { notFound } from "@tanstack/react-router";
import { fetchArchivePage, fetchCategories, slimPost } from "@/lib/wp";

export const BLOG_CATEGORY_SLUGS = [
  "ti",
  "seguranca",
  "suporte-tecnico",
  "transformacao-digital",
  "governanca-de-ti",
  "empresa",
  "otimizacao",
  "infraestrutura-de-ti",
  "allied-it",
  "cloud",
] as const;

export async function loadBlogListing(page: number, categorySlug?: string) {
  if (!Number.isInteger(page) || page < 1) throw notFound();

  const categories = await fetchCategories(true);
  const visibleCategories = categories.filter((category) =>
    BLOG_CATEGORY_SLUGS.includes(category.slug as (typeof BLOG_CATEGORY_SLUGS)[number]),
  ).map((category) =>
    category.slug === "cloud" ? { ...category, name: "Cloud" } : category,
  );
  const category = categorySlug
    ? visibleCategories.find((item) => item.slug === categorySlug)
    : undefined;

  if (categorySlug && !category) throw notFound();

  const result = await fetchArchivePage({ page, categoryId: category?.id ?? null });
  if (page > result.totalPages) throw notFound();
  return {
    posts: result.posts.map(slimPost),
    totalPages: result.totalPages,
    categories: visibleCategories,
    category: category ?? null,
    page,
  };
}