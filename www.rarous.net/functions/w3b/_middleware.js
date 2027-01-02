import { defFeed } from "@gryphoon/components/feed.js";
import { defPagination } from "@gryphoon/components/pagination.js";
import { parseHTML } from "linkedom/worker";

/**
 * @param {EventContext<Env>} context
 */
export async function onRequestGet({ request, next }) {
  const resp = await next();
  const { searchParams } = new URL(request.url);
  const contentType = resp.headers.get("content-type");
  if (resp.ok && contentType?.startsWith("text/html")) {
    const html = await resp.text();
    const { document, window } = parseHTML(html);
    document.location = new URL(request.url);

    const params = new URLSearchParams({ page: searchParams.get("page") ?? "0", pageSize: "24" });
    const tag = searchParams.get("tag");
    if (tag) params.set("tag", tag);
    const api = await fetch(`https://gryphoon.work/api/v1/w3blogy.cz/articles/?${params}`, {
      headers: { accept: "application/json" },
    });
    const { entries, pagination } = await api.json();

    const ArticlesFeed = defFeed(window);
    ArticlesFeed.register();
    const feed = document.querySelector(ArticlesFeed.tagName);
    if (feed) {
      feed.data = entries;
      feed.itemsCount = pagination.totalItems;
    }

    const FeedPagination = defPagination(window);
    FeedPagination.register();
    const paginationElement = document.querySelector(FeedPagination.tagName);
    if (paginationElement) {
      paginationElement.dataset.currentPage = searchParams.get("page") ?? 0;
      paginationElement.dataset.itemsCount = feed?.itemsCount ?? 0;
    }

    document.querySelector("link[rel=canonical]").href = request.url;
    return new Response(document.toString(), resp);
  }
  return resp;
}