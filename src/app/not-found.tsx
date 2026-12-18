import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-4 py-24 text-center">
      <p className="font-mono text-sm font-medium text-primary">404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        The page you are looking for does not exist or has moved somewhere
        else.
      </p>
      <Button asChild size="lg" className="mt-8 h-10 px-4">
        <Link href="/">Back to home</Link>
      </Button>
    </main>
  );
}
