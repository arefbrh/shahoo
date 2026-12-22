import { requireOilGuide } from "@/lib/oil-guide-access";
import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/oil-guide")({
  beforeLoad: requireOilGuide,
  component: OilGuideLayout,
});

function OilGuideLayout() {
  return <Outlet />;
}
