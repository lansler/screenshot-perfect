import { useEffect } from "react";
import { useMatches } from "react-router";
import hero from "@/assets/flight-twilight.jpg.asset.json";

export type PageMeta = { title: string } & Record<string, string>;

// Site-wide defaults. A page's own entry overrides these key by key.
// index.html carries the landing page's tags for crawlers that do not run JavaScript.
const defaults: PageMeta = {
  title: "Flight Price Notifier",
  description: "機票降價通知 — Your budget. Your next adventure.",
  author: "Lovable",
  "og:title": "Flight Price Notifier",
  "og:description": "機票降價通知 — Your budget. Your next adventure.",
  "og:type": "website",
  "twitter:card": "summary_large_image",
  "twitter:site": "@Lovable",
};

const page = (title: string, description: string, ogDescription: string, extra: Record<string, string> = {}): PageMeta => ({
  title,
  description,
  "og:title": title,
  "og:description": ogDescription,
  "og:type": "website",
  "twitter:card": "summary",
  ...extra,
});

export const pageMeta = {
  home: page(
    "Flight Price Notifier — 機票降價通知",
    "設定航線與目標價，機票降價就通知你。Set a route and a target price — we email you when the fare drops.",
    "設定航線與目標價，機票降價就通知你。Your budget. Your next adventure.",
    { "twitter:card": "summary_large_image", "og:image": hero.url, "twitter:image": hero.url },
  ),
  signIn: page("Sign in | Flight Price Notifier", "Sign in to your Flight Price Notifier account.", "Your next trip starts here. Sign in to your account."),
  signUp: page("Create an account | Flight Price Notifier", "Create your Flight Price Notifier account with email and password.", "Get ready for your next affordable adventure."),
  resetPassword: page("Reset password | Flight Price Notifier", "Securely reset your Flight Price Notifier password.", "Choose a new password for your account."),
  dashboard: page("Your dashboard | Flight Price Notifier", "Your flight route dashboard and account preferences.", "Manage your Flight Price Notifier account.", { robots: "noindex" }),
};

// Keys that only some pages set, so they must be removed when moving to a page without them.
const optionalKeys = ["og:image", "twitter:image", "robots"];

function applyPageMeta(meta?: PageMeta) {
  const { title, ...tags } = { ...defaults, ...meta };
  document.title = title;
  for (const key of optionalKeys) {
    if (!(key in tags)) document.head.querySelector(`meta[name="${key}"], meta[property="${key}"]`)?.remove();
  }
  for (const [key, content] of Object.entries(tags)) {
    const attribute = key.startsWith("og:") ? "property" : "name";
    let tag = document.head.querySelector(`meta[${attribute}="${key}"]`);
    if (!tag) {
      tag = document.createElement("meta");
      tag.setAttribute(attribute, key);
      document.head.append(tag);
    }
    tag.setAttribute("content", content);
  }
}

// Keeps the document head in step with the `handle.meta` of the current route.
export function usePageMeta() {
  const meta = (useMatches().at(-1)?.handle as { meta?: PageMeta } | undefined)?.meta;
  useEffect(() => applyPageMeta(meta), [meta]);
}
