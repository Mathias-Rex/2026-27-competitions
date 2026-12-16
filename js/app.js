/*
 * Indítás és eseménykezelők. A felület szerkezetét az index.html YAML leírása adja (createDOMBlocks buildUI),
 * a származtatott adatokat a derive.js számolja, ez a fájl a forrás-állapotot és a kezelőket köti össze.
 */

const STATE_KEY = 'competitionsUiState';

// Mentett állapot (localStorage) a forrás-állapotba
function loadSaved() {
    const saved = { active: {}, timeFilter: 'all', detailsOpen: true };
    try {
        const raw = localStorage.getItem(STATE_KEY);
        if (!raw) return saved;
        const s = JSON.parse(raw);
        if (s.active) Object.keys(s.active).forEach(id => { if (typeof s.active[id] === 'boolean') saved.active[id] = s.active[id]; });
        if (s.timeFilter === 'all' || s.timeFilter === 'upcoming') saved.timeFilter = s.timeFilter;
        if (typeof s.detailsOpen === 'boolean') saved.detailsOpen = s.detailsOpen;
    } catch (e) { /* hibás vagy nem elérhető mentés: alapértelmezés */ }
    return saved;
}

function saveSource(state) {
    try {
        localStorage.setItem(STATE_KEY, JSON.stringify({
            active: state.get('active'),
            timeFilter: state.get('timeFilter'),
            isDetailsSectionOpen: state.get('detailsOpen'),
            detailsOpen: state.get('detailsOpen')
        }));
    } catch (e) { /* localStorage nem elérhető */ }
}

const currentTheme = () => (isDark() ? 'dark' : 'light');

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
}

function hasSavedTheme() {
    try { const t = localStorage.getItem('theme'); return t === 'dark' || t === 'light'; } catch (e) { return false; }
}

// A forrás-állapot kulcsai, amelyek változásakor a származtatott adatok újraszámolódnak
const SOURCE_KEYS = ['active', 'timeFilter', 'selectedId', 'theme'];

function sourceOf(state) {
    return {
        active: state.get('active'),
        timeFilter: state.get('timeFilter'),
        selectedId: state.get('selectedId'),
        theme: state.get('theme')
    };
}

function syncActiveFlags(active) {
    competitions.forEach(c => { c.active = !!active[c.id]; });
}

function startApp() {
    const saved = loadSaved();
    const active = {};
    competitions.forEach(c => { active[c.id] = typeof saved.active[c.id] === 'boolean' ? saved.active[c.id] : c.active; });
    syncActiveFlags(active);

    const source = { active, timeFilter: saved.timeFilter, selectedId: pickDefaultSelectedEvent(), theme: currentTheme() };
    const wide = window.innerWidth >= 1024;

    // a hivatkozott adatok (a YAML-ben $név vagy ${név})
    const data = {
        icons: ICONS,
        downloads: DOWNLOADS.map(group => ({ ...group, colorStyle: `--c-color:${group.color}` })),
        workshopProjects: workshopProjectCards(),
        timelineSettings: {
            monthWidth: wide ? 353 : 260,
            labelWidth: wide ? 210 : 104,
            today: TODAY_STR,
            todayLabel: `Ma (${TODAY_INFO.shortHu})`
        },
        todayFull: TODAY_INFO.fullHu,
        todayLegend: `Ma (${TODAY_INFO.shortHu})`
    };

    const handlers = {
        // téma
        toggleTheme({ state }) {
            const next = currentTheme() === 'dark' ? 'light' : 'dark';
            try { localStorage.setItem('theme', next); } catch (e) { /* nincs mentés */ }
            applyTheme(next);
            state.set('theme', next);
        },
        // versenykapcsoló kártya: bárhová kattintva vált, a kapcsolóra kattintást a checkbox maga kezeli
        competitionCardClick({ state, event, el }) {
            if (event.target.closest('.checkbox-input')) return;
            state.toggle('active.' + el.dataset.competitionId);
        },
        competitionSwitchChanged({ state, event }) {
            const id = event.target.closest('[data-competition-id]').dataset.competitionId;
            state.set('active.' + id, event.target.checked);
        },
        // idővonal
        hoverEvent({ state }, milestone) { state.set('selectedId', milestone.id); },
        openEvent({ state }, milestone) {
            state.set('selectedId', milestone.id);
            B.openModal('event-modal');
        },
        // Workshop projekt kártya: a workshop eseményének megnyitása
        openProjectEvent({ state, el }) {
            state.set('selectedId', el.dataset.eventId);
            B.openModal('event-modal');
        },
        // logó vagy projektkép nagyban, a képnézegető ablakban
        openImage({ state, event, el }) {
            event.stopPropagation();
            state.set('imageView', { src: el.dataset.src, alt: el.dataset.alt || '', caption: el.dataset.caption || '' });
            B.openModal('image-modal');
        },
        // naptár menü és kattintás-megállítás
        openCalendarMenu({ event, el }) {
            event.stopPropagation();
            openCalMenu(el.dataset.eventId, el);
        },
        stopPropagation({ event }) { event.stopPropagation(); },
        // Újdonságok ablak
        acceptWhatsNew({ state }) {
            try {
                localStorage.setItem('whatsNewAccepted', JSON.stringify({ version: state.get('whatsNew.version'), acceptedAt: new Date().toISOString() }));
            } catch (e) { /* nincs mentés */ }
            B.closeModal('whats-new-modal');
        }
    };

    const page = document.getElementById('page').textContent;
    const ui = B.buildUI(page, {
        parent: 'app',
        handlers,
        data,
        state: {
            menuOpen: false,
            detailsOpen: saved.detailsOpen,
            ...source,
            ...derive(source),
            imageView: { src: '', alt: '', caption: '' },
            whatsNew: whatsNewData()
        }
    });
    window.ui = ui;

    const state = ui.state;
    let syncing = false;
    state.subscribe(SOURCE_KEYS, () => {
        if (syncing) return;
        syncing = true;
        try {
            syncActiveFlags(state.get('active'));
            // ha a kiválasztott esemény versenye kikapcsolt, választunk egy aktívat
            const found = findEventById(state.get('selectedId'));
            if (!found || !found.comp.active) state.set('selectedId', pickDefaultSelectedEvent());
            const next = derive(sourceOf(state), state.snapshot);
            state.batch(() => Object.entries(next).forEach(([k, v]) => state.set(k, v)));
            saveSource(state);
        } finally {
            syncing = false;
        }
    });
    state.subscribe(['detailsOpen'], () => saveSource(state));

    if (window.matchMedia) {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
            if (hasSavedTheme()) return;
            const next = e.matches ? 'dark' : 'light';
            applyTheme(next);
            state.set('theme', next);
        });
    }

    setupTimelineLook();
    initSecretLinks();

    if (state.get('whatsNew.show')) {
        B.openModal('whats-new-modal');
        document.getElementById('whats-new-ok-button')?.focus();
    }
}

/**
 * Az idővonal kinézete a main ággal egyező: a hónapfeliratok „2026. dec.” alakúak és a hónap kezdetén állnak,
 * és az idővonal induláskor a mai napra görget.
 */
function setupTimelineLook() {
    const gantt = document.getElementById('timeline');
    if (!gantt) return;
    const fixTicks = () => {
        const years = [...gantt.querySelectorAll('.gantt-year')].map(el => ({ left: parseFloat(el.style.left), text: el.textContent.trim() }));
        gantt.querySelectorAll('.gantt-tick').forEach(tick => {
            if (tick.dataset.full) return;
            const left = parseFloat(tick.style.left);
            const year = years.filter(y => y.left <= left + 0.01).pop();
            tick.dataset.full = '1';
            tick.textContent = (year ? year.text + '. ' : '') + tick.textContent.trim();
        });
    };
    fixTicks();
    new MutationObserver(fixTicks).observe(gantt, { childList: true, subtree: true });
    setTimeout(() => {
        const scroller = gantt.querySelector('.gantt-scroll');
        const today = gantt.querySelector('.gantt-today');
        if (!scroller || !today || scroller.scrollWidth <= scroller.clientWidth) return;
        const todayX = today.getBoundingClientRect().left - scroller.getBoundingClientRect().left + scroller.scrollLeft;
        scroller.scrollLeft = Math.max(0, todayX - scroller.clientWidth / 3);
    }, 60);
}

/**
 * Védett hivatkozás (az esemény linkProtected mezője, pl. versenyfeladatsor): a szem gombot kétszer
 * meg kell nyomni, majd harmadszorra 2 másodpercig nyomva tartani, csak ekkor jelenik meg a link.
 * Ha a lépések között túl sok idő telik el, vagy a nyomva tartást korán elengedik, elölről kell kezdeni.
 */
const SECRET_HOLD_MS = 2000;
const SECRET_STEP_MS = 2500;

function initSecretLinks() {
    let st = null; // { btn, taps, last, timer }
    const reset = () => {
        if (st) {
            clearTimeout(st.timer);
            st.btn.classList.remove('is-armed', 'is-holding');
        }
        st = null;
    };
    const reveal = btn => {
        const wrap = btn.closest('.secret-link');
        const link = wrap && wrap.querySelector('.secret-link-target');
        btn.classList.remove('is-armed', 'is-holding');
        if (link) {
            link.classList.remove('is-hidden');
            btn.classList.add('is-hidden');
        }
        st = null;
    };
    document.addEventListener('pointerdown', e => {
        const btn = e.target.closest('.secret-link-btn');
        if (!btn) return;
        e.preventDefault();
        const now = Date.now();
        if (!st || st.btn !== btn || now - st.last > SECRET_STEP_MS) {
            reset();
            st = { btn, taps: 0, last: now, timer: 0 };
        }
        st.last = now;
        if (st.taps >= 2) {
            btn.classList.add('is-holding');
            st.timer = setTimeout(() => reveal(btn), SECRET_HOLD_MS);
        }
    });
    const release = e => {
        if (!st) return;
        if (st.taps >= 2) {
            // a nyomva tartást a 2 másodperc előtt elengedte: elölről
            if (st.btn.classList.contains('is-holding')) reset();
            return;
        }
        if (e.type === 'pointercancel') { reset(); return; }
        st.taps += 1;
        st.last = Date.now();
        if (st.taps >= 2) st.btn.classList.add('is-armed');
    };
    document.addEventListener('pointerup', release);
    document.addEventListener('pointercancel', release);
    document.addEventListener('contextmenu', e => { if (e.target.closest('.secret-link-btn')) e.preventDefault(); });
}

let appStarted = false;
// Csak egyszer futhat: egyes böngészőbővítmények a betöltés után újra elsütik a DOMContentLoaded eseményt.
function boot() {
    if (appStarted) return;
    appStarted = true;
    startApp();
}

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', boot);
} else {
    boot();
}
