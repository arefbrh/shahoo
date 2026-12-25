import assert from "node:assert/strict";
import test from "node:test";
import { pinSslMode } from "./postgres-url.ts";

test("weak-sounding SSL modes are written as the strict mode node-postgres already applies", () => {
  assert.equal(
    pinSslMode("postgres://u:p@host/db?sslmode=require&channel_binding=require"),
    "postgres://u:p@host/db?sslmode=verify-full&channel_binding=require",
  );
  assert.equal(
    pinSslMode("postgres://host/db?a=1&sslmode=prefer"),
    "postgres://host/db?a=1&sslmode=verify-full",
  );
});

test("local, disabled and libpq-compatible strings are left alone", () => {
  for (const url of [
    "postgres://localhost:5432/db",
    "postgres://host/db?sslmode=disable",
    "postgres://host/db?sslmode=no-verify",
    "postgres://host/db?uselibpqcompat=true&sslmode=require",
  ]) {
    assert.equal(pinSslMode(url), url);
  }
});
