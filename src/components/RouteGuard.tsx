"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { routes, protectedRoutes } from "@/resources";
import { PasswordInput } from "@once-ui-system/core";
import NotFound from "@/app/not-found";
import styles from "./RouteGuard.module.scss";

interface RouteGuardProps {
  children: React.ReactNode;
}

// Whether a route is enabled and whether it needs a password are both known
// from the pathname alone, so public pages render straight away (and are in
// the server HTML). Only protected pages wait on the auth check.
function isRouteEnabled(pathname: string | null): boolean {
  if (!pathname) return false;

  if (pathname in routes) {
    return routes[pathname as keyof typeof routes];
  }

  const dynamicRoutes = ["/blog", "/work"] as const;
  for (const route of dynamicRoutes) {
    if (pathname.startsWith(route) && routes[route]) {
      return true;
    }
  }

  return false;
}

const RouteGuard: React.FC<RouteGuardProps> = ({ children }) => {
  const pathname = usePathname();
  const isPasswordRequired = Boolean(protectedRoutes[pathname as keyof typeof protectedRoutes]);

  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(isPasswordRequired);
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!isPasswordRequired) return;

    let cancelled = false;
    setCheckingAuth(true);
    setIsAuthenticated(false);

    fetch("/api/check-auth").then((response) => {
      if (cancelled) return;
      setIsAuthenticated(response.ok);
      setCheckingAuth(false);
    });

    return () => {
      cancelled = true;
    };
  }, [pathname, isPasswordRequired]);

  const handlePasswordSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const response = await fetch("/api/authenticate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (response.ok) {
      setIsAuthenticated(true);
      setError(undefined);
    } else {
      setError("Incorrect password");
    }
  };

  if (!isRouteEnabled(pathname)) {
    return <NotFound />;
  }

  if (isPasswordRequired && checkingAuth) {
    return (
      <div className={styles.gate}>
        <span className="dossier-label">
          <span className="status-dot" /> Verifying clearance…
        </span>
      </div>
    );
  }

  if (isPasswordRequired && !isAuthenticated) {
    return (
      <form className={styles.gate} onSubmit={handlePasswordSubmit}>
        <span className="dossier-label">
          Access level: <strong className="dossier-signal">Restricted</strong>
        </span>
        <h1 className={`dossier-title ${styles.title}`}>Classified</h1>
        <span className={`stamp ${styles.stamp}`}>Clearance required</span>
        <p className="dossier-label">This file is password protected.</p>
        <div className={styles.field}>
          <PasswordInput
            id="password"
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            errorMessage={error}
          />
        </div>
        <button type="submit" className={styles.submit}>
          Unseal file →
        </button>
      </form>
    );
  }

  return <>{children}</>;
};

export { RouteGuard };
