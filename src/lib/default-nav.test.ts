import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_NAV, menuOrDefault } from "./default-nav.ts";

test("an empty CMS menu falls back to the default links", () => {
  assert.deepEqual(menuOrDefault([], "header"), DEFAULT_NAV.header);
});

test("a configured CMS menu is used as is", () => {
  const items = [{ label: "الف", href: "/a" }];
  assert.equal(menuOrDefault(items, "footer-help"), items);
});
