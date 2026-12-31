# jellyfin-midnight

![Midnight illustrated theme preview](assets/preview.jpg)

Custom Jellyfin theme for Syntropy. Designed for Jellyfin Web 12's Modern layout, with a limited Legacy fallback. No JavaScript, external fonts, credentials or server-specific configuration.

## Install

In Jellyfin administrator **Dashboard → Branding → Custom CSS**, put this import at the top of the CSS field:

```css
@import url("https://cdn.jsdelivr.net/gh/dvinferno/jellyfin-midnight@main/theme.css");
```

Remove old Midnight navigation overrides to avoid conflicts; retain unrelated CSS. Save and hard-refresh your client. Branding CSS affects all web users; native clients may not support it.

The main branch tracks theme updates, subject to CDN and browser caching. For controlled production changes, replace `main` with a specific full commit SHA. Removing the import rolls back this theme without touching media or the server database.

## Modules

- `theme.css`: CSS entry point
- `css/variables.css`: shared colors, rounding and font stack
- `css/navigation.css`: lightly tinted, liquid-glass rounded top navigation, centered desktop links, hover, active and focus styles
- `css/media-bar.css`: style the synopsis, metadata and glass action buttons, and fade the featured backdrop into the dark home rows. Adjust `--mid-fade-depth` to change the length of the transition.
- `css/sections.css`: scoped homepage section headings, spacing, cards, text and watch progress

The Modern top bar hides Playlists and Requests. The numbered Custom Tabs fallback assumes Requests is the sole custom tab (#customTabButton_0). Remove that fallback in navigation.css if you repurpose it. This styling does not revoke access. Home rows keep their configured order, content and scroll behavior. Test against your installed plugins.

- `css/details.css` styles shared item detail pages, including movies, series and episodes.

## Sharing and accessibility

The preview is original artwork. Merge [the optional meta tags](docs/preview-head.html) into the public page head using a persistent HTML transformation, replacing duplicate tags. CSS imports cannot install these tags. Check the HTML response while signed out before sharing. The tags apply to the entire web client, so keep preview content generic.

Use the shared 225° tonal ramp and Jellyfin's purple and blue accents. Preserve keyboard focus and mark urgent actions with explicit visible text such as “Expires today” alongside any warning color. Keep dynamic warning text in the application and its translations.

## Motion check

On the target device, record 15 seconds of the Home carousel and detail navigation in browser DevTools Performance with normal CPU speed. Check active animation frames for intervals above 41.7 ms (24 fps). Repeat with a trailer playing. If frames lag, try `:root { --mid-glass-filter: none; }` after the import and record again. Reduced motion and reduced transparency are supported.

## Debugging

In the browser console, the following read-only expression should return `0.7.0` once the stylesheet has loaded:

```js
getComputedStyle(document.documentElement).getPropertyValue("--syn-theme-version").trim()
```

If it is empty, inspect the CSS network request and look for CDN, caching, content-security-policy or existing CSS import errors. If loaded but not visible, inspect the header's actual DOM selectors.

## Roadmap

Login → player → mobile refinements.

## Responsive checks

The two-column detail view applies to desktop layout from 64rem. Phones retain Jellyfin's own mobile poster. Test Jellyfin Web at 320px, 390px, tablet widths and landscape. Check a long title, all playback actions, subtitle selection, Media Bar, the navigation overflow menu and horizontal home rows. Check keyboard focus after rotating. Actual frame rate depends on the device and enabled plugins.

## Detail artwork and mobile menu

Enable **Details Banner** in Jellyfin Web display settings. The title needs available backdrop artwork. The shared desktop background and inline mobile banner fade to the same color as the home rows. This CSS cannot supply missing images.

The mobile menu retains native links, scrolling and swipe behavior. Original Play, Trailer and More glyphs live in `css/icons.css`. Omit that import to use the stock icons. Toggle icons stay native. Test on both a movie and a series, including missing art, long titles and the mobile drawer in landscape.
