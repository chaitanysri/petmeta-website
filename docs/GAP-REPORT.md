# Gap report

## Run 1 layout audit (before code changes)

| Routes | Layout and behavior |
| --- | --- |
| / | Root layout and animated intro. Intro leads to sign-in. Store Home is /home. |
| /home | DeliveryHome supplies the Sunny background and width rules. ShopFront mounts SiteHeader with local search, account and location callbacks. DeliveryHome mounts ShopFooter and its own Marketplace. |
| /pets, /pets/[animal], /pets/details/[id] | PetsLayout supplies SitePage with shared header, footer, cart and dropdown state. Pet directory and detail styles belong to their content. |
| /food, /accessories, /grooming, /vet, /toys, /health, /offers | CategoryPage supplies SitePage. Category banners, responsive filters and listing grids stay with the page. |
| /about | AboutPage supplies SitePage. About branding and content widths are scoped to its content. |
| Product details | Opened in a full-screen dialog from the marketplace or collection. Each rendering branch mounts header and footer and hides them during image zoom. Navigation closes the dialog. |
| /bookings, /booking/[id], /chat, /profile, /transition | Legacy PetMeta catch-all or transition UI. Its functional sidebar and per-route content stay in place. |
| /cookie-policy | Standalone legal content. |
| /login, /register, /forgot-password, /reset-password, /business, /business/portal, /business/review, /rider and /rider/* | Auth, business and rider exceptions keep their own layouts. |
| /api/* | API handlers have no layout. |

Root layout owns providers and the global stylesheet order. The cascade starts with globals, cookies, animations and home, then header-footer-fixes and feature CSS, followed by shop-layout, theme-sunny, petmeta-unified, petmeta-navigation-footer, site-chrome, amazon-product, footer-v2, about, category-pages, category-listing and ui-polish. Site chrome uses the delivery-home scope. Home needs its outer scope for hero, booking and mobile navigation. Category, About and product widths remain content-specific. Keep the shared sticky header and footer rules in their existing order, the existing responsive CSS and the shared cart and dropdown event listeners.


## Run 1 changes

StoreLayout now owns the storefront header and footer, including both branches of product details. Home lives at the same /home URL as a dedicated route. The intro stays at /. Existing route-level chrome and cart handlers remain in use. Removed both Explore PetMeta labels and the home category strip. The reference search found only markup and CSS for the removed strip, with no incoming links, scroll targets, query parameters, or translation keys to repoint. The side rail retains its links.


## Catalog references

The staged catalog was checked against all five Android breed-name files. Four profiles received sourced general traits. [AKC Labrador](https://www.akc.org/dog-breeds/labrador-retriever/) [AKC Golden Retriever](https://www.akc.org/dog-breeds/golden-retriever/) [CFA Persian](https://cfa.org/breed/persian/) [CFA Siamese](https://cfa.org/breed/siamese/).

## Final delivery gaps

The production site builds and uses temporary app tiles and catalog artwork. Supply the exact 197 PNG masters in docs/MISSING-IMAGES.md. The category images in that inventory are optional and have skeletons. No permanent high-resolution export was available. Use the shared asset and export tables to replace Android assets once the masters are supplied. Approve the 20 proposed tortoise species and supply the verified HTTPS app URL for Love Meet. The Android source directory was left read only.
