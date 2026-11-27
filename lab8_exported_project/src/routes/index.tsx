import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Особистий бюджет — бюджет студента" },
      {
        name: "description",
        content: "Особистий бюджет студента: власні доходи, витрати та місячний баланс.",
      },
      { property: "og:title", content: "Особистий бюджет — бюджет студента" },
      {
        property: "og:description",
        content: "Власні доходи, витрати та місячний баланс студента.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/dashboard" });
  },
});
