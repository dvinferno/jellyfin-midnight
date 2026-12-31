/* Midnight 0.11 | Replace the previous JavaScript Injector entry.
   No external dependencies. Menu positioning works without Enhanced. */
(() => {
    'use strict';
    const key = Symbol.for('midnight.controls.v11');
    if (window[key]) return;
    window[key] = true;
    const shortcut = document.createElement('button');
    shortcut.type = 'button';
    shortcut.id = 'mid-enhanced';
    shortcut.title = 'Jellyfin Enhanced';
    shortcut.setAttribute('aria-label', shortcut.title);
    shortcut.setAttribute('aria-haspopup', 'dialog');
    const glyph = document.createElement('span');
    glyph.className = 'material-icons mid-tune';
    glyph.setAttribute('aria-hidden', 'true');
    glyph.textContent = 'tune';
    shortcut.append(glyph);
    let opening = false;
    shortcut.addEventListener('click', async () => {
        if (opening) return;
        opening = true;
        try {
            const je = window.JellyfinEnhanced;
            if (typeof je?.showEnhancedPanel === 'function') await je.showEnhancedPanel();
            else document.getElementById('jellyfinEnhancedSettingsLink')?.click();
        } catch (error) {
            console.warn('Midnight could not open Jellyfin Enhanced', error);
        } finally { opening = false; }
    });

    const searchSelector = 'a[href*="#/search"], .headerSearchButton, button[aria-label="Search" i], a[aria-label="Search" i], [data-testid="SearchIcon"], .material-icons.search, svg path[d^="M15.5 14h-.79"]';
    function syncShortcut() {
        const ready = typeof window.JellyfinEnhanced?.showEnhancedPanel === 'function'
            || document.getElementById('jellyfinEnhancedSettingsLink');
        if (ready && !/^#\/(video|login|wizard|dashboard)([/?]|$)/i.test(location.hash)) {
            for (const bar of document.querySelectorAll('.MuiAppBar-root .MuiToolbar-root, .skinHeader:not(.osdHeader) .headerTop')) {
                if (!bar.getClientRects().length || bar.closest('.osdHeader')) continue;
                const search = bar.querySelector(searchSelector)?.closest('button,a,[role="button"]');
                if (search && bar.contains(search) && search.getClientRects().length) {
                    if (shortcut.nextElementSibling !== search) search.before(shortcut);
                    return;
                }
            }
        }
        if (shortcut.isConnected) shortcut.remove();
    }

    // Jellyfin renders the sheet outside the card. Remember the actual opener
    // before focus transfers to a menu command.
    let pending, sheet, opener, expiry, frame;
    const resize = new ResizeObserver(() => schedule());
    function detach() {
        resize.disconnect();
        if (sheet) {
            for (const prop of ['--mid-left','--mid-edge','--mid-room']) sheet.style.removeProperty(prop);
            sheet.removeAttribute('data-mid-side');
        }
        sheet = opener = null;
    }
    function place() {
        const r = opener.getBoundingClientRect();
        if (!r.width || !r.height) return detach();
        const view = window.visualViewport;
        const x = view?.offsetLeft || 0, y = view?.offsetTop || 0;
        const w = view?.width || innerWidth, h = view?.height || innerHeight;
        const gap = 8, pad = 16;
        const above = r.top - y - gap - pad;
        const below = y + h - r.bottom - gap - pad;
        const top = above >= 120 || above >= below;
        const room = Math.floor(top ? above : below);
        if (room < 48) return detach();
        const left = Math.max(x + pad, Math.min(x + w - sheet.offsetWidth - pad,
            r.left + (r.width - sheet.offsetWidth) / 2));
        const edge = top ? innerHeight - r.top + gap : r.bottom + gap;
        sheet.dataset.midSide = top ? 'above' : 'below';
        sheet.style.setProperty('--mid-left', Math.round(left) + 'px');
        sheet.style.setProperty('--mid-edge', Math.round(edge) + 'px');
        sheet.style.setProperty('--mid-room', room + 'px');
    }
    document.addEventListener('click', e => {
        const b = e.target.closest?.('button, [role="button"], .itemAction');
        if (!b || !b.closest('.libraryPage, #itemDetailPage') ||
            !(b.matches('.btnMoreCommands, .btnCardOptions, [data-action="menu"]') ||
              b.querySelector('.more_vert, .more_horiz'))) return;
        pending = b;
        clearTimeout(expiry);
        expiry = setTimeout(() => { pending = null; }, 2500);
        schedule();
    }, true);
    function update() {
        frame = 0;
        syncShortcut();
        if (sheet && (!sheet.isConnected || !opener.isConnected)) detach();
        if (pending?.isConnected) {
            const menus = document.querySelectorAll('.actionSheet:not(.hide):not([aria-hidden="true"])');
            const menu = menus[menus.length - 1];
            if (menu && menu !== sheet && menu.offsetWidth && menu.querySelector('.actionSheetMenuItem')) {
                detach();
                sheet = menu;
                opener = pending;
                pending = null;
                resize.observe(opener);
                resize.observe(sheet);
            }
        }
        if (sheet) place();
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update); }
    const observer = new MutationObserver(records => {
        if (pending || (sheet && !sheet.isConnected) ||
            records.some(r => [...r.addedNodes, ...r.removedNodes].some(n =>
                n.nodeType === 1 && (n === shortcut || n.matches('.MuiToolbar-root,.headerTop,.MuiAppBar-root,#jellyfinEnhancedSettingsLink') ||
                n.closest('.MuiToolbar-root,.headerTop') || n.querySelector('.MuiToolbar-root,.headerTop,#jellyfinEnhancedSettingsLink'))))) schedule();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
    for (const name of ['resize','hashchange','pageshow']) window.addEventListener(name, schedule);
    window.visualViewport?.addEventListener('resize', schedule);
    document.addEventListener('scroll', e => {
        if (sheet && !sheet.contains(e.target)) schedule();
    }, true);
    let tries = 0;
    const wait = setInterval(() => {
        schedule();
        if (shortcut.isConnected || ++tries >= 120) clearInterval(wait);
    }, 500);
    schedule();
})();
