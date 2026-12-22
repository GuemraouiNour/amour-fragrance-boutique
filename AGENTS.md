<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep public pages as French TanStack leaf routes with unique metadata, using the shared shell and semantic global design system so navigation and styling stay consistent.
- Store the public catalog in Cloud products, with anonymous published-row reads only and no browser writes; owners manage catalog rows through the authenticated Lovable Cloud data editor.
- Keep commerce formatting, locale and WhatsApp URL construction in src/lib/amour.ts so future locales and verified product data share the same rules.
- Demo rows never carry invented price, volume, category, stock or olfactory claims and use inquiry-only WhatsApp messages, preventing illustrative products from being sold as real inventory.

- Store former promotional prices alongside current prices in the Cloud catalog; share price rendering across cards and details, and always order at the current price to prevent promotion discrepancies.
- Keep imported catalog-photo CDN pointers in src/assets/catalog and reference their URLs from catalog rows so media remains project-hosted rather than hotlinked.
- Guest orders use a validated POST server function and an atomic service-role-only database function to verify published real inventory and current prices, persist private orders, and deduplicate retries; no public order reads or browser writes are permitted.
- On-site orders are requests pending manual confirmation; owners process them in the Lovable Cloud data editor, with no simulated payment, automatic notification, or stock reservation.
- On Vercel, use Nitro's server adapter and generated Build Output API routing, never an index.html fallback; catalog loaders require server-side public connection variables as well as browser values.
