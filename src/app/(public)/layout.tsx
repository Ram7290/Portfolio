import type { ReactNode } from "react";

import { ChatWidget } from "@/components/public/chat-widget";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import {
  AmbientBackground,
  ScrollProgress,
} from "@/components/public/parallax";
import { getSiteConfig, getSocialLinks } from "@/lib/content";

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const [config, socialLinks] = await Promise.all([
    getSiteConfig(),
    getSocialLinks(),
  ]);

  return (
    <>
      <AmbientBackground />
      <ScrollProgress />
      <SiteHeader config={config} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <ChatWidget />
      <SiteFooter config={config} socialLinks={socialLinks} />
    </>
  );
}
