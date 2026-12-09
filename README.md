# WebP Studio

A free, private, bilingual browser-based static WebP converter. No backend, analytics or image uploads. Persian typography uses Google Fonts (Vazirmatn); if unavailable, the app falls back to local fonts. Image conversion remains available offline.

## GitHub Pages
1. Create a public repository (e.g. `webp-studio`).
2. Upload all files from this directory to the repository root.
3. In Settings → Pages, choose Deploy from a branch, `main`, `/ (root)`, then Save.
4. Open the published URL. After the first successful visit, the service worker caches the app for offline use. Install via your browser's install menu if supported.

## Local development
Run `python -m http.server 8000` in this directory and open `http://localhost:8000`. Opening index.html directly is not supported because ES modules and service workers require HTTP(S).

## Features
Batch conversion, quality and approximate maximum file size, fit/center crop/padding/stretch, transparent or colored backgrounds, filename prefix/suffix/numbering, per-image settings, comparison, ZIP export, presets, Persian/English, dark mode and offline PWA.

## Limitations
- Uses native Canvas WebP encoding (lossy); not libwebp/WASM. Animated inputs produce static images. HEIC/TIFF and other formats depend on browser decoding.
- Target size is attempted by adjusting quality without reducing dimensions. If unattainable, the smallest attempted output is shown with a warning.
- Canvas output is limited to 40 million pixels and 16383 px per side for memory safety. Large batches may exhaust browser memory. ZIP32 has a 4 GB limit.
- Crop is centered, not manually repositionable. Inner margin is relative to canvas, not detected visual bounds. No-upscale can reduce requested output dimensions for non-fit modes.
- Images are decoded sequentially on the main thread; no Web Worker yet. Image metadata is not preserved.
- Update cache version in sw.js when deploying changed assets.

## راهنمای فارسی
تمام فایل‌ها را در ریشه مخزن عمومی گیت‌هاب بارگذاری کنید. در Settings → Pages، شاخه main و پوشه root را انتخاب کنید. تصاویر را وارد کنید، تنظیمات را انتخاب و تبدیل کنید. فایل‌ها روی دستگاه پردازش می‌شوند. پس از اولین بارگذاری موفق، استفاده آفلاین نیز ممکن است. حجم هدف تضمینی نیست؛ در صورت عدم دستیابی هشدار نمایش داده می‌شود. تصاویر متحرک به خروجی ثابت تبدیل می‌شوند.

MIT License — see LICENSE.

## v1.0.2
- Maximum longest-side limit (256–2560 px), preserving output aspect ratio.
- Original and output dimensions displayed after conversion.
