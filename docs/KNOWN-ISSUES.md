# Known issues

- Build environment could not fetch the Google Fonts Anton stylesheet. Next skipped font optimization and completed the build.
- Next reported an existing Node localStorage warning during static generation. Build completed.
- Live Firebase and checkout were outside the browser fixture. The fixture covered layout and controls without production requests.
- The untouched business portal and cookie policy showed a small rounded First Load JS increase after the storefront route split. Storefront route bundles decreased.
- Love Meet: the Android package ID was found, but the official download or deep-link URL could not be verified. Set NEXT_PUBLIC_PETMETA_ANDROID_URL in the deployment environment.
- A Run 2 build completed after Next retried workers under load. Subsequent validation limited workers with CIRCLE_NODE_TOTAL=5 without changing project configuration.

- Final First Load JS was 302 kB for Home, 105 kB for the species directory and 98.4 kB for pet details, below their respective baselines. The shared runtime displayed 87.8 kB versus 87.7 kB. The untouched business portal and cookie policy displayed 239 versus 238 kB and 96.6 versus 96.5 kB. The strict budget is missed on those reported figures.
- No qualifying permanent tile or breed master was supplied. The Android export lists pending paths and includes the migration instructions.
- Optional category photos are missing and show skeletons. See docs/MISSING-IMAGES.md for exact filenames.
- The starting write profile allowed staging but denied direct ZIP creation in the parent directory for both Compress-Archive and tar. Build and verify the ZIP in the approved cache, then publish that verified file to the requested parent path.
