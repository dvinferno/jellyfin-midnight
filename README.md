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
- `css/navigation.css`: lightly tinted, liquid-glass rounded top navigation, centered desktop links, hover, active and focus styles
- `css/media-bar.css`: style the synopsis, metadata and glass action buttons, and fade the featured backdrop into the dark home rows. Adjust `--mid-fade-depth` to change the length of the transition.
- `css/sections.css`: scoped homepage section headings, spacing, cards, text and watch progress

The Modern top bar hides Playlists and Requests. The numbered Custom Tabs fallback assumes Requests is the sole custom tab (#customTabButton_0). Remove that fallback in navigation.css if you repurpose it. This styling does not revoke access. Home rows keep their configured order, content and scroll behavior. Test against your installed plugins.

## Debugging

In the browser console, the following read-only expression should return `0.6.0` once the stylesheet has loaded:

```js
getComputedStyle(document.documentElement).getPropertyValue("--syn-theme-version").trim()
```

If it is empty, inspect the CSS network request and look for CDN, caching, content-security-policy or existing CSS import errors. If loaded but not visible, inspect the header's actual DOM selectors.

## Roadmap

Navigation → home and cards → details → login → player → mobile refinements.
