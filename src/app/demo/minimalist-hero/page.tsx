import type { Metadata } from "next";

import MinimalistHeroDemo from "@/components/ui/minimalist-hero-demo";

export const metadata: Metadata = {
  title: "Minimalist Hero Demo",
};

export default function MinimalistHeroDemoPage() {
  return <MinimalistHeroDemo />;
}
