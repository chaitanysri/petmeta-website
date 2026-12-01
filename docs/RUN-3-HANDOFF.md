# Run 3 handoff

## Changed files

- assets-src/prompts.json now maps all 197 slots and required master filenames.
- scripts/build-images.mjs builds non-upscaled AVIF/WebP outputs, validates native master dimensions, records the missing-image inventory and exports qualifying Android files when supplied. scripts/generate-images.mjs, package.json and .env.example expose the owner-run generator.
- docs/SHARED-ASSETS.md maps app sources and atlases to website masters and explicit Android targets. export-for-app/README.md maps exact files and the Flutter asset directory entries. Current export contains documentation only because no permanent master was supplied.
- components/PointImage.tsx and app/discovery.css show skeletons for missing optional category photos. public/category-photos/README.md describes the optional inputs.
- docs/MISSING-IMAGES.md, docs/GAP-REPORT.md and docs/KNOWN-ISSUES.md record native photo needs and remaining limitations.

## Test results

- Image pipeline completed for all 15 temporary tiles. Manifest cardinality is 197. Generator passed node --check; npm run generate-images and the OpenAI Images API were not executed.
- npm run typecheck and npm run build passed after Part E and again in Part F. Production build emitted 36 static page outputs.
- npm run check:links verified all 182 detail profiles and related routes.
- Edge checked Home, Pets, Dog, Labrador Retriever detail, Cat, Food and About at 360, 768, 1280 and 1920 px. Each rendered one header and footer, matched computed chrome geometry and colors at the same widths, and opened account and cart controls. Product dialog rendered the same header and footer. Browser used the local signed-in fixture. Live authentication, external payment, and real seller publication were not exercised.

## Open items

- Supply 15 square 1024×1024 or larger tile masters and 182 portrait 1200×1500 or larger 4:5 masters. Exact filenames appear in docs/MISSING-IMAGES.md and assets-src/prompts.json. Optional category pictures are listed in the same inventory.
- Approve the 20 proposed names in docs/TORTOISE-SPECIES.md and supply matching portraits.
- Supply the verified Android download or deep-link URL for NEXT_PUBLIC_PETMETA_ANDROID_URL.
- For the 65 atlas-only breed slots, the Android maintainer must add individual asset references when replacing the atlas artwork.
- Packaging fallback: create and verify the ZIP in the approved D-drive cache if direct creation in the parent is denied, then copy the verified ZIP to the requested final path.
