# mazanoke-cn

Client-side, offline-capable image compression and format conversion tool derived from [Mazanoke](https://github.com/civilblur/mazanoke) (`GPL-3.0`).

## Key Modifications from Upstream Mazanoke
- **Simplified Chinese Interface & Theme System**: Localized UI controls, descriptions, and theme-aware neutral styling.
- **Scenario Presets (`assets/js/presets.js`)**: Added one-click optimization presets (web/blog WebP, compact <= 200 KB, EXIF metadata removal, avatar resize).
- **Interactive Before/After Comparison (`assets/js/compare.js`)**: Added split-screen slider dialog to inspect compressed output against the original image.
- **On-Demand HEIC/HEIF Loading**: Deferred `heic-to.js` and `libheif.js` until HEIC/HEIF files are selected so initial page loads stay fast.

## Third-Party Libraries (`assets/vendor/`)
- `browser-image-compression`: https://github.com/Donaldcwl/browser-image-compression (`MIT`)
- `heic-to` & `libheif`: https://github.com/hoppergee/heic-to / https://github.com/strukturag/libheif
- `jszip`: https://github.com/Stuk/jszip (`MIT` OR `GPL-3.0`)
- `utif`, `ico.js`, `png2ico.js`
- `Geist` / `Geist Mono` fonts (`SIL Open Font License 1.1`, see `OFL.txt`)

## License

This project is licensed under the **GNU General Public License v3.0 (`GPL-3.0`)** — see [`LICENSE`](./LICENSE) for the full license text.
