import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Shield, LayoutDashboard, Radar } from "lucide-react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="glass rounded-2xl p-10 text-center max-w-md">
        <h1 className="text-7xl font-bold neon-text font-display">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Signal Lost</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          This endpoint is not in our threat map.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="glass rounded-2xl p-10 text-center max-w-md">
        <h1 className="text-xl font-semibold">System Anomaly Detected</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The analyzer encountered an unexpected fault.
        </p>
        <button
          onClick={() => { router.invalidate(); reset(); }}
          className="mt-6 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Retry
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "AI-Powered Cyber Threat Analyzer" },
      { name: "description", content: "ML-driven SOC platform for real-time cyber threat detection, classification, and response." },
      { property: "og:title", content: "AI-Powered Cyber Threat Analyzer" },
      { property: "og:description", content: "ML-driven SOC platform for real-time cyber threat detection, classification, and response." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function Nav() {
  const linkCls = "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors";
  const activeCls = "text-foreground bg-primary/10 neon-border";
  return (
    <header className="sticky top-0 z-50 border-b border-border/40 backdrop-blur-xl bg-background/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0 h-10 w-10 rounded-xl neon-border grid place-items-center bg-primary/10">
            <Shield className="h-5 w-5 text-primary" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-sm sm:text-base font-bold tracking-wider truncate">
              CYBER<span className="neon-text">THREAT</span>.AI
            </div>
            <div className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest">SOC Intelligence v1.0</div>
          </div>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          <Link to="/" className={linkCls} activeProps={{ className: `${linkCls} ${activeCls}` }} activeOptions={{ exact: true }}>
            <LayoutDashboard className="h-4 w-4" /> <span className="hidden sm:inline">Dashboard</span>
          </Link>
          <Link to="/analyzer" className={linkCls} activeProps={{ className: `${linkCls} ${activeCls}` }}>
            <Radar className="h-4 w-4" /> <span className="hidden sm:inline">Threat Analyzer</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen">
        <Nav />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
          <Outlet />
        </main>
        <footer className="border-t border-border/40 mt-16 py-6 text-center text-xs text-muted-foreground font-mono">
          <span className="neon-text">●</span> SECURE CONNECTION · ML MODEL ACTIVE · AIML PROJECT
        </footer>
      </div>
    </QueryClientProvider>
  );
}
