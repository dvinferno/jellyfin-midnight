/* Midnight 0.13 | Replace the previous JavaScript Injector entry.
   No external dependencies. Menu positioning works without Enhanced. */
(() => {
    'use strict';
    const key = Symbol.for('midnight.controls.v11');
    if (window[key]) return;
    window[key] = true;
    // Mirror the native playback percentage. Avoid timers and live TV bars.
    const barSelector = '.itemProgressBarForeground';
    function markProgress(fill) {
        const bar = fill.parentElement;
        if (!bar?.classList.contains('itemProgressBar')) return;
        const width = fill.style.width;
        const value = width.endsWith('%') ? Number.parseFloat(width) : NaN;
        if (value > 0 && value < 100 && bar.closest('.card') &&
            !bar.closest('[data-automode]') && !fill.classList.contains('itemProgressBarForeground-recording')) {
            bar.dataset.midPercent = Math.min(99, Math.max(1, Math.round(value))) + '%';
        } else delete bar.dataset.midPercent;
    }
    const observed = new WeakSet();
    function trackProgress(fill) {
        markProgress(fill);
        if (observed.has(fill)) return;
        observed.add(fill);
        new MutationObserver(() => markProgress(fill)).observe(fill, {
            attributes: true, attributeFilter: ['style']
        });
    }
    function scanProgress(node) {
        if (node.nodeType !== 1) return;
        if (node.matches(barSelector)) trackProgress(node);
        else node.querySelectorAll(barSelector).forEach(trackProgress);
    }
    scanProgress(document.documentElement);
    const progressUpdates = new MutationObserver(records => {
        for (const record of records) {
            if (record.target.dataset?.midPercent && !record.target.querySelector(barSelector) &&
                record.target.classList.contains('itemProgressBar')) delete record.target.dataset.midPercent;
            record.addedNodes.forEach(scanProgress);
        }
    });
    progressUpdates.observe(document.documentElement, {
        childList: true, subtree: true
    });
    // Continue Watching uses the signed-in Jellyfin client's read-only resume list.
    // The native Home row takes priority, even if it loads after ours.
    let host, owner, client, rail, ticket = 0, timer;
    const visible = el => !!el?.getClientRects().length && !el.closest('.hide,[aria-hidden="true"]');
    function destination() {
        const search = document.querySelector('#searchPage:not(.hide) .searchSuggestions');
        if (visible(search) && !document.getElementById('searchTextInput')?.value.trim()
            && !search.closest('.je-search-seerr')) return search;
        const home = document.querySelector('#homeTab .sections');
        if (!visible(home)) return null;
        for (const section of home.querySelectorAll('.verticalSection')) {
            if (!visible(section) || !section.querySelector('.card')) continue;
            const title = section.querySelector('.sectionTitle')?.textContent.trim();
            if (/^continue watching\b/i.test(title) ||
                (section.querySelector(':scope > h2.sectionTitle.padded-left') &&
                 section.querySelector('[data-monitor="videoplayback,markplayed"]'))) return null;
        }
        return home.querySelector('.homeSectionsContainer') || home;
    }
    function card(item, api) {
        const link = document.createElement('a');
        link.className = 'mid-resume-card';
        link.href = '#/details?id=' + encodeURIComponent(item.Id) + '&serverId=' + encodeURIComponent(api.serverId());
        const title = item.SeriesName || item.Name || 'Video';
        const subtitle = item.SeriesName ? item.Name : '';
        const art = document.createElement('span');
        art.className = 'mid-resume-art';
        const type = item.ImageTags?.Thumb ? 'Thumb' : item.BackdropImageTags?.length ? 'Backdrop' : 'Primary';
        if (api.getScaledImageUrl && (item.ImageTags?.[type] || item.BackdropImageTags?.length)) {
            const img = document.createElement('img');
            img.alt = '';
            img.loading = 'lazy';
            img.addEventListener('error', () => img.remove(), { once: true });
            img.src = api.getScaledImageUrl(item.Id, { type, maxWidth: 560 });
            art.append(img);
        }
        const data = item.UserData || {};
        const pct = Math.min(100, Math.max(0, Number(data.PlayedPercentage ??
            (item.RunTimeTicks ? 100 * data.PlaybackPositionTicks / item.RunTimeTicks : 0)) || 0));
        const progress = document.createElement('span');
        if (pct > 0 && pct < 100) art.dataset.midPercent = Math.min(99, Math.max(1, Math.round(pct))) + '%';
        progress.style.width = pct + '%';
        art.append(progress);
        link.append(art);
        for (const text of [title, subtitle]) {
            if (!text) continue;
            const label = document.createElement('span');
            label.textContent = text;
            link.append(label);
        }
        link.setAttribute('aria-label', [title, subtitle, Math.round(pct) + '% watched'].filter(Boolean).join(', '));
        return link;
    }
    function syncResume() {
        const api = window.ApiClient;
        const user = api?.getCurrentUserId?.();
        const target = user && api.getJSON && api.getUrl ? destination() : null;
        if (target === host && user === owner && api === client && (!rail || rail.isConnected)) return;
        const id = ++ticket;
        rail?.remove();
        rail = null;
        host = target;
        owner = user;
        client = api;
        if (!host) return;
        (async () => {
            const result = await api.getJSON(api.getUrl('UserItems/Resume', {
                userId: user, mediaTypes: 'Video', limit: 12, enableUserData: true,
                enableImageTypes: 'Primary,Backdrop,Thumb', imageTypeLimit: 1
            }));
            if (id !== ticket || api !== window.ApiClient || api.getCurrentUserId() !== user ||
                target !== destination() || !result?.Items?.length) return;
            const row = document.createElement('section');
            row.className = 'mid-resume padded-left padded-right';
            const heading = document.createElement('h2');
            heading.className = 'sectionTitle';
            heading.textContent = 'Continue Watching';
            const list = document.createElement('div');
            list.className = 'mid-resume-list';
            for (const item of result.Items) if (item.Id) list.append(card(item, api));
            if (!list.childElementCount) return;
            row.append(heading, list);
            if (target.matches('.searchSuggestions')) target.after(row);
            else {
                const first = target.querySelector(':scope > .verticalSection:not(:has(#slides-container))');
                target.insertBefore(row, first);
            }
            rail = row;
        })().catch(() => console.warn('Midnight could not load Continue Watching.'));
    }
    function queueResume() {
        clearTimeout(timer);
        timer = setTimeout(syncResume, 180);
    }
    window.addEventListener('hashchange', () => {
        ++ticket;
        host = null;
        rail?.remove();
        rail = null;
        queueResume();
    });
    document.addEventListener('input', event => {
        if (event.target.id === 'searchTextInput') syncResume();
    }, true);
    document.addEventListener('viewshow', queueResume);
    window.addEventListener('pageshow', queueResume);
    const watch = new MutationObserver(records => {
        if (records.some(r => r.target.closest?.('#homeTab, #searchPage') ||
            [...r.addedNodes].some(n => n.nodeType === 1 && (n.matches('#homeTab,#searchPage') ||
                n.querySelector('#homeTab,#searchPage'))))) queueResume();
    });
    watch.observe(document.documentElement, { childList: true, subtree: true });
    queueResume();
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
