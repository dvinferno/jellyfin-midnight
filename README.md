# jellyfin-midnight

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
- `css/navigation.css`: lightly tinted, liquid-glass rounded top navigation, hover, active and focus styles

The initial release intentionally only styles navigation. All native tab links and overflow behavior are preserved; detailed live-client compatibility still needs testing.

## Debugging

In the browser console, the following read-only expression should return `0.2.1` once the stylesheet has loaded:

```js
getComputedStyle(document.documentElement).getPropertyValue("--syn-theme-version").trim()
```

If it is empty, inspect the CSS network request and look for CDN, caching, content-security-policy or existing CSS import errors. If loaded but not visible, inspect the header's actual DOM selectors.

## Roadmap

Navigation → home and cards → details → login → player → mobile refinements.
