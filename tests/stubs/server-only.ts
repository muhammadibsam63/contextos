// The real `server-only` package throws outside a React Server Components
// environment. Tests exercise the same server modules directly in Node, so the
// guard is replaced with a no-op while the modules themselves stay unchanged.
export {};
