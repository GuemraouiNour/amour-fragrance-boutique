# Deploying AMOUR on Vercel

AMOUR uses TanStack Start with server-rendered pages and server functions. Do not
deploy only `dist/client`, and do not rewrite every URL to `index.html`. That
would drop the catalog server function used by the collection and product pages.

## Vercel settings

1. Use the repository root as the Root Directory.
2. Framework Preset: **Other** (`vercel.json` sets this).
3. Build Command: **bun run build** (`vercel.json` sets this).
4. Disable any Output Directory override, especially `dist` or `dist/client`.
   Nitro creates `.vercel/output` in the Vercel Build Output API format, including
   static assets, the server function, and routing instructions.
5. Remove any old catch-all rewrite to `/index.html` from your downloaded copy.
   The server must receive page requests and TanStack server-function requests.

Vercel supplies `VERCEL=1`; `vite.config.ts` selects Nitro's `vercel` preset in
that environment. Lovable preview and publishing retain their default adapter.

## Catalog connection

In Vercel **Settings → Environment Variables**, configure both the browser and
server public connection values for the environment you are deploying:

| Name | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | Existing public Lovable Cloud URL from your project configuration |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Existing public publishable key from your project configuration |
| `SUPABASE_URL` | The same public URL, reachable from Vercel (not a localhost or sandbox-only address) |
| `SUPABASE_PUBLISHABLE_KEY` | The same public publishable key |

The browser values are used during the build. The server values are used when
the catalog loader runs. Missing server values can leave the homepage visible
while the collection fails; that is a catalog connection error, not a missing
route. Never put a private service key in a `VITE_` variable. The existing on-site
order submission additionally depends on a private server credential, which is
not available to export from Lovable Cloud; configuring public catalog access
does not by itself make that order submission portable to Vercel.

## Verify after redeploying

After updating the code and environment settings, redeploy in Vercel when ready:

- Open `/`, then click **Découvrir nos parfums** to reach `/produits`.
- Open `/produits` directly and refresh it.
- Click **Voir le parfum** and refresh `/parfums/<a-real-product-slug>`.
- Open `/commander/<a-real-product-slug>?quantity=1` for a priced, available product
  and confirm the form loads. This does not verify order submission.
- An unknown product slug should show a not-found page, not the homepage.

No deployment is launched automatically by this change. If an error persists,
check Vercel's function logs for the failing request and confirm the server
environment values are present.

References: [TanStack hosting](https://tanstack.com/start/latest/docs/framework/react/guide/hosting),
[Nitro on Vercel](https://nitro.build/deploy/providers/vercel).