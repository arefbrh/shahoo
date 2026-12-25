import { createFileRoute } from "@tanstack/react-router";
import { BLOCKED_ROBOTS_TXT, robotsTxt, searchIndexingEnabled } from "@/lib/seo";
import { requestOrigin } from "@/server/seo/origin";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: async () =>
        new Response(
          searchIndexingEnabled(process.env) ? robotsTxt(requestOrigin()) : BLOCKED_ROBOTS_TXT,
          {
            headers: {
              "content-type": "text/plain; charset=utf-8",
              "cache-control": "public, max-age=300",
            },
          },
        ),
    },
  },
});
