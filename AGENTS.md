# Architecture rules
- Blog contact placement uses parse5 source offsets without serializing CMS HTML; React portals mount shared-design buttons into render-only slots, and reserved contact fragments bypass TOC resolution.
- Blog contact triggers opt into a captured submission origin through the single general-contact host; override only payload formulario/pagina, never conversion event fields or other callers' defaults.
- Derive blog FAQPage from visible HTML through a browser-safe parser and emit it with BlogPosting and BreadcrumbList in one article graph; ignore embedded CMS schemas to prevent duplicates.
- Resolve blog TOC targets and original-fragment aliases through the same pure HTML transformer with explicit article slug and canonical origin before and after browser sanitization; localize root/self-article fragments only with a resolved target, preserve existing ids and unrelated links, and keep scrolling offset local to the article so SSR, hydration and other pages stay consistent.
- Keep Cyber Shield enrichment data browser-safe and its visual overrides scoped to `.cyber-page`; shared CTA copy overrides must be opt-in so FAQ, forms and other pages remain unaffected.
- Resolve the organization schema through a browser-safe pathname selector for page-specific exclusions; never mutate the shared company schema or change other pages.

- Resolve thank-you WhatsApp subjects through one browser-safe page map and capture the URL at successful submission in both modal wrappers; this preserves the actual filled-page origin even if the route changes before acknowledgement.

- Reuse `BlogListing` for every blog archive route so the index, pagination, and category pages keep identical markup and styling.
- Blog archives cache only category-filtered id/title/date indexes for five minutes in a bounded per-isolate cache with concurrent-request deduplication; hydrate only the selected card IDs with full content and selective embeds, preserving the existing oldest-title deduplication and API order without changing individual-post or SEO caching.
- Enable blog search only through the index's explicit prop; lazily cache its full published WordPress index in the browser so initial SSR and other archives remain unchanged.
- Derive every machine-readable blog modification date through `effectiveModifiedDate` so article metadata and sitemap entries stay consistent.
- Build service-page JSON-LD through `serviceSchema` from each page's visible FAQ array so structured and visible content cannot diverge.
- Pass page-specific HubSpot form IDs and accessible descriptions through CTA props; keep shared defaults unchanged so other pages retain their forms.
- Home and About content CTAs opt in to GENERAL_CONTACT_FORM; shared navigation remains independent so other pages retain their contact behavior.
- Institutional product forms opt in through PRODUCT_FORMS and route-level props; shared page components retain campaign defaults to isolate /lp consumers.
- Keep legacy WordPress redirects and gone responses in the server's pre-routing handler, with exact mappings in PAGE_REDIRECTS; this preserves real blog routes and ensures permanent slash normalization.- Careers applications post to the public `/api/public/candidatura` route, which emails via Resend only when `RESEND_API_KEY` and `CAREERS_FROM_EMAIL` exist and never stores files or logs personal data; the footer opens the popup only through `careersPopupEnabled` or the `?candidatura=teste` preview param, so public behavior is unchanged until activation.
- Campaign attribution (utm_*, gclid, fbclid) lives only in `src/lib/utm.ts`, captured in the root on load and every navigation, and every HubSpot modal fills empty hidden fields via `fillUtmFields` on ready and before submit; one store keeps all forms consistent.
- Navigation, footer and generic "/contato" CTAs open the general HubSpot form through `GeneralContactLink`, which dispatches to the single `GeneralContactHost` in the root; one host survives menus unmounting, while page content CTAs keep their own specific forms.
- Campaign landing pages show a non-clickable top logo: LP `SiteHeader` renders a plain image and LP bodies pass `logoLink={false}` to `SiteNavbar`, whose default stays linked so institutional pages keep their home link.
- "Trabalhe Conosco" in the footer opens `CareersInfoModal` (email instructions) while `careersPopupEnabled` is false and no `?candidatura=teste`; that single flag switches it back to the form modal, keeping the form and endpoint untouched.

- Field Service visual experiments reuse FieldServicePage with legacy markup; campaign conversion features and styles opt in only on /lp/field-service so the experiment and other routes remain unchanged.
- LeadForm initial question values are optional and validated against existing options; preserve submission, masking, attribution and thank-you logic for every caller.

- Field Service compact modal styling is opt-in through ContactModal compact; keep shared LeadForm behavior and the legacy visual experiment unchanged.
- The campaign Brazil SVG uses a proportionate Natural Earth outline with short local connections, service pulses and tool icons, never a continuous flight-like route; keep markers in its coordinate system and motion CSS-only with reduced-motion support.
- Field Service scope uses one section CTA and non-interactive cards only on the campaign; keep pain-card interactions and legacy experiment unchanged.
- Field Service campaign hero fills the small viewport height minus its existing header, with intrinsic overflow for short screens; its single scope CTA completes the responsive grid without changing the visual experiment.
