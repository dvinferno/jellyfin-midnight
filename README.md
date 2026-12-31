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

The mobile menu retains native links, scrolling and swipe behavior. Original Play, Trailer and More glyphs live in `css/icons.css`. Omit both icon imports to use stock artwork. Test on both a movie and a series, including missing art, long titles and the mobile drawer in landscape.

## Enhanced shortcut and anchored More menus

With Midnight loaded and Jellyfin Enhanced enabled, add the full contents of [enhanced-button.js](js/enhanced-button.js) to a JavaScript Injector entry named **Midnight Enhanced**. Use plain JavaScript without script tags. Enable it, save and reload Jellyfin Web. Replace any older copy in that entry. This script also positions media menus above the pressed button or below it when headroom is limited. Long menus scroll. The sliders button beside Search opens the existing Enhanced user panel. It requires the Enhanced `showEnhancedPanel` hook (checked against 12.20.0.0). The avatar menu is unchanged. Disable the entry and reload to remove it. CSS alone cannot load this script.

The navigation icons use local SVG masks. The server logo, user avatar and unknown custom links keep their own artwork. Test the mobile drawer, active Cast, SyncPlay badge, keyboard focus and route changes after a web client upgrade.

The header and mobile drawer hide Favorites. Hearts, library filters and saved favorites stay available. The library module styles view controls, menus, headings and media cards while preserving the guide timeline.

## Playback, Search and site icons

The player module styles the native Jellyfin Web playback panel and leaves seeking, auto-hide and chapter previews to the client. Search uses its own input and suggestion styles. The glyph module covers known Material icon classes and selected MUI paths across the site. New plugin icons and unrecognized paths keep native artwork. Forced colors use native glyphs.

On a phone and desktop, test the Search shortcut, the first and last media menus, a long cast list, Play/Pause, Mute, fullscreen, scrubbing and subtitles. If the shortcut is missing, check the enabled Injector entry, reload the page and verify that Enhanced opens from the avatar menu. No script is loaded by a CSS import.

## Continue Watching and player menus

Replace the existing Midnight JavaScript Injector entry with the complete current [script](js/enhanced-button.js) and reload. It requests up to twelve resumable videos through the current signed-in Jellyfin client. No credentials or history are stored by the script. The row links to item details and shows saved progress. It appears only on Home when a visible native Continue Watching row is absent. The fallback applies even if a user omitted that Home section. No row appears when Jellyfin returns no videos. The script uses English labels.

The stylesheet alone styles player menus and aligns Seerr. Verify a long subtitle list, audio selection, playback speed, a partially watched episode, and switching accounts on both desktop and mobile.

## Account controls and progress

The account module styles the avatar menu and personal preferences. Midnight hides the Favorite and Enhanced Bookmark actions only in the video transport controls. It keeps existing saved items. The CSS enlarges progress bars. Replace the existing Midnight JavaScript Injector entry with the current script to show percentage badges. The badges use native progress widths or the existing Continue Watching response. They require no additional requests.

## Login and dashboard

The login panel and administrative dashboard share the original static [Eclipse artwork](assets/eclipse.webp). No library art or sign-in data is used to render it. The dashboard keeps Jellyfin's native responsive grid and drawer. On mobile the dashboard uses translucent panels without per-widget blur.

After updating the CSS, replace the existing Injector script to limit resume requests to Home. Search hides stale Midnight rows even if an older script is loaded. To test the login screen without ending an active admin session, open Jellyfin in a private browser window.
