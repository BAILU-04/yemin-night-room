# Yemin scene channels

Copy the twelve JavaScript files here to `dist/scene/channels/`, and copy `../assets/` to `dist/assets/`.

Project IDs in shelf order are `pop`, `wild-talker`, `glass-ui`, `todo-glass`, `mcd-usual-migrate`, `mcd-order-challenge`, `music`, `wonders-ex`, `mosslume`, `baiyao-card-house`. `intro.js` supplies the home program. Every module exports a default channel with `id`, `title`, `years`, `length`, `about`, `cassette`, `ownsAudio`, and `mount`.

```js
const channel = (await import('./channels/pop.js')).default;
const instance = channel.mount({ canvas, ctx, width: 1024, height: 768, audio });
instance.frame(timeInMilliseconds, deltaInMilliseconds);
instance.input({ type: 'stop' }); // Pause without disposal.
instance.input({ type: 'play' });
instance.input({ type: 'next' }); // Also prev and click.
instance.stop(); // Idempotent disposal.
```

`instance.clock` is the elapsed loop time in seconds. The home program is 60 seconds, MOSSLUME 48 seconds, and the other tapes 24 seconds. `cassette.drawLabel(ctx, width, height)` paints the original 1024 × 160 spine design at any resolution. `years` is empty because project dates were not supplied.

The asset base defaults to `new URL('../../assets/', import.meta.url)`. To preview this working package in another location, set `globalThis.__YEMIN_ASSET_BASE__` to an absolute URL ending in `/` before mounting. Image paths remain relative and do not include a deployment hostname.

Each channel draws a 1024 × 768 composition, fitted without distortion into the supplied canvas. Images use containment, so controls and all four user-provided MOSSLUME images remain intact. The intro rotates all ten projects; MOSSLUME rotates two new public README gameplay screenshots, then the four original user images. The MCD migration tape uses the repository's workflow diagram, labeled as a diagram. No video, voice, external sound, or external font is requested. `ownsAudio` and `music` are false; site-wide background sound remains the host's responsibility.

The host owns its animation loop. Channels add no timers, RAF callbacks, or document event listeners. They honor `prefers-reduced-motion`, allow manual next/previous even when reduced motion is active, detach image handlers on disposal, and keep content visible if an image fails. Chinese font fallbacks include PingFang SC, Heiti SC, Microsoft YaHei, and Noto Sans CJK SC.

Verification: `../verify-channels.mjs` renders all eleven channels and cassette labels with the bundled Canvas runtime, and checks pause, resume, next, previous, reduced motion, and repeated teardown. PNG previews are under `../previews/`. The verification script is a local tool and should not be deployed.
