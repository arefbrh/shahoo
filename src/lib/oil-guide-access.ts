import { notFound } from "@tanstack/react-router";

// D-018. Reopening requires a reviewed code change, independent of DB configuration.
export function requireOilGuide(): void {
  throw notFound();
}
