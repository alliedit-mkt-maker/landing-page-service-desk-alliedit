import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/lp/field-service")({
  component: Outlet,
});
