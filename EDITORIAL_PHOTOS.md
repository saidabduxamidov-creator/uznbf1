# Editorial photography — provenance and use

This release replaces the original illustration-style seed covers with **real photographic images** on the international-competition and news pages. No existing Admin-uploaded media is modified.

## Source and license

The image files are served from [Pexels](https://www.pexels.com/), under the [Pexels License](https://www.pexels.com/license/). The license allows website and commercial use without mandatory attribution. It **does not** grant permission to suggest that an identifiable athlete, brand, venue, competition or photographer endorses UZNBF.

All replacements in `src/lib/editorial-photography.ts` are **illustrative**: none of them shows the specific named UZNBF, INBA/PNBA or WNBF competitions, so captions and texts must never present them as event coverage. (The on-photo “Illustrative photo” badge was removed at the federation's request, Oct 2026.) Each photo is used only once on the site. For event-specific images, upload the organizer's authorized event photos via Admin; an uploaded image always takes precedence.

| Pexels photo ID | Attribution (where identified) | Editorial subject |
| --- | --- | --- |
| [20400630](https://www.pexels.com/photo/men-during-bodybuilding-event-20400630/) | Jaime Blanchart | Real contest with athletes onstage |
| [17852467](https://www.pexels.com/photo/topless-man-in-bodybuilding-competition-17852467/) | Andras Stefuca | Dramatic athlete onstage |
| [11267101](https://www.pexels.com/photo/body-builder-showing-off-his-muscles-11267101/) | Ushindi Namegabe | Bodybuilder performing onstage |
| [11267102](https://www.pexels.com/photo/back-view-of-a-shirtless-man-flexing-his-muscles-while-on-stage-11267102/) | Ushindi Namegabe | Back pose during a competition |
| [7005757](https://www.pexels.com/photo/a-man-flexing-his-muscle-while-holding-a-trophy-7005757/) | RDNE Stock project | Athlete with a trophy (World Championships) |
| [5327535](https://www.pexels.com/photo/topless-man-flexing-his-muscles-5327535/) | Tima Miroshnichenko | Athlete flexing (Asia-Pacific) |
| [5327541](https://www.pexels.com/photo/shirtless-man-flexing-his-muscles-5327541/) | Tima Miroshnichenko | Athlete flexing (WNBF Worlds article) |
| [8875307](https://www.pexels.com/photo/shirtless-man-with-muscular-body-flexing-his-biceps-8875307/) | — | Athlete flexing (Natural Pro article) |
| [29825221](https://www.pexels.com/photo/dedicated-man-lifting-weights-in-modern-gym-29825221/) | — | Training (INBA season finale article) |
| [3014237](https://www.pexels.com/photo/man-lifting-dumbells-3014237/) | Oscar Machado | Bodybuilder working with weights |
| [3735728](https://www.pexels.com/photo/test-tubes-in-laboratory-3735728/) | Polina Tankilevitch | Test samples, laboratory |
| [5327476](https://www.pexels.com/photo/a-bodybuilder-working-out-at-the-gym-5327476/) | Tima Miroshnichenko | Athlete training |
| [4398350](https://www.pexels.com/photo/a-man-holding-dumbbells-4398350/) | Antoni Shkraba | Athlete training |
| [32695888](https://www.pexels.com/photo/athletic-man-lifting-dumbbells-in-dark-gym-32695888/) | Asso Myron | Low-key gym training |

## Technical behavior

- The override activates **only** for matching, original seed-media paths such as `/media/competitions/inba-pnba-natural-olympia-2026.webp`.
- Any replacement photo uploaded via **Admin** receives its own URL and takes precedence automatically.
- The old `/public/media/*.webp` cover remains in the repository and is used as the background fallback.
- External images are requested directly from `images.pexels.com`. **Production browser/network verification is still recommended**; a truly self-contained deployment should download, compress and legally self-host selected licensed assets instead of hotlinking.
- Alt text is localized and describes what the photo shows.
- To turn an override off, remove its key from `editorialPhotos`. To restore the previous global media component, revert the commits listed in the Git history.

## Before promoting to production

1. Open the homepage, competition list, an individual competition, news list and individual article in all three locales.
2. Check the images load on desktop and mobile, and check fallback behavior if Pexels is blocked.
3. Verify each actual event's dates/venues and that no unrelated photos are misrepresented as event coverage.
4. Run `npm ci`, `npm run lint` and `npm run build` with the required environment variables in the deployment pipeline.
5. Prefer official, authorized event photography for any specific named event once available.
