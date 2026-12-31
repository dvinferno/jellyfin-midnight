/* Midnight 0.10 | Paste into JavaScript Injector as plain JS.
   Uses Jellyfin Enhanced's existing user panel, including its lazy loader. */
(() => {
    'use strict';
    const key = Symbol.for('midnight.enhanced');
    if (window[key]) return;
    window[key] = true;
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'mid-enhanced';
    button.title = 'Jellyfin Enhanced';
    button.setAttribute('aria-label', button.title);
    button.setAttribute('aria-haspopup', 'dialog');
    const icon = document.createElement('span');
    icon.className = 'material-icons mid-tune';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = 'tune';
    button.append(icon);
    let busy = false;
    button.addEventListener('click', async () => {
        const je = window.JellyfinEnhanced;
        if (busy || typeof je?.showEnhancedPanel !== 'function') return;
        busy = true;
        try {
            await je.showEnhancedPanel();
        } catch (error) {
            console.warn('Midnight could not open Jellyfin Enhanced', error);
        } finally {
            busy = false;
        }
    });

    const target = '.MuiAppBar-root .MuiToolbar-root:first-of-type a[href^="#/search"], ' +
        '.skinHeader:not(.osdHeader) .headerTop .headerSearchButton';
    function sync() {
        const search = document.querySelector(target);
        if (!search || typeof window.JellyfinEnhanced?.showEnhancedPanel !== 'function'
            || /^#\/(video|login|wizard|dashboard)([/?]|$)/i.test(location.hash)) {
            if (button.isConnected) button.remove();
            return;
        }
        if (button.parentElement !== search.parentElement) search.before(button);
    }
    let pending = false;
    function schedule() {
        if (pending) return;
        pending = true;
        requestAnimationFrame(() => { pending = false; sync(); });
    }
    const observer = new MutationObserver(records => {
        if (button.isConnected && button.parentElement?.querySelector('a[href^="#/search"], .headerSearchButton')) return;
        if (records.some(r => r.addedNodes.length || r.removedNodes.length)) schedule();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener('hashchange', schedule);
    window.addEventListener('pageshow', schedule);
    // Enhanced can finish loading without a DOM mutation.
    let tries = 0;
    const wait = setInterval(() => {
        if (++tries >= 60 || typeof window.JellyfinEnhanced?.showEnhancedPanel === 'function') {
            clearInterval(wait);
            schedule();
        }
    }, 500);
    schedule();
})();
