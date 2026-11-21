import React from "react";
import { HavenErrorPage } from "@/components/errors/HavenErrorPage";

export default function NotFound() {
  return <HavenErrorPage code="404" />;
}
