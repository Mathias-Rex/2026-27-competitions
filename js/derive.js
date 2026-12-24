/*
 * A nézet (index.html YAML) számára származtatott adatok: a createDOMBlocks `derive` szabályai (DERIVED).
 *
 * A forrás-állapot kicsi: active (versenykapcsolók), timeFilter, selectedId, detailsOpen, menuOpen, theme.
 * Minden szabály a forrás-állapotból számol (tiszta függvény), a könyvtár a forrás változásakor újraszámol, és csak
 * akkor ír, ha az eredmény szerkezetileg változott; az `each` a változatlan elemeket megtartja, a megváltozottakat
 * helyben frissíti. Ezért itt nem kell az azonosságot kézzel megőrizni, és a származtatott kulcsokat nem kell
 * visszaírni.
 *
 * A színek a témától függnek (compVars / cc a <html data-theme> alapján), ezért a színt tartalmazó szabályok
 * a `theme` kulcsot is figyelik.
 *
 * Az itt használt mezőnevek (pl. `event.colorStyle`, `competition.cssClass`) a YAML-ben ugyanígy szerepelnek,
 * ezért a nevek szándékosan teljesek és beszédesek. A nézetlogika (melyik osztály, melyik felirat) is itt van,
 * a YAML csak megjelenít.
 */

/** Egy letölthető dokumentum sora (workshop dokumentumok és a versenyenkénti letöltések közös alakja). */
function documentRow(doc) {
    return { title: doc.title, description: doc.desc || '', href: doc.file, sizeText: 'PDF, ' + doc.size };
}

const isActive = (active, competition) => !!(active && active[competition.id]);
const activeCompetitions = active => competitions.filter(competition => isActive(active, competition));

/** Egy versenykapcsoló kártya adatai. */
function competitionSummary(competition, active) {
    const upcomingCount = competition.events.filter(event => !isPast(event.date)).length;
    const on = isActive(active, competition);
    return {
        id: competition.id,
        name: competition.name,
        targetGroup: competition.targetGroup,
        organizer: competition.organizer,
        active: on,
        cssClass: 'cmp-filter' + (on ? '' : ' is-off'),
        upcomingText: `${upcomingCount} hátralévő esemény`,
        colorStyle: compVars(competition)
    };
}

/** Az idővonal sorai: versenyenként egy sáv, az eseményekből mérföldkövekkel. */
function timelineRows(active) {
    return activeCompetitions(active).map(competition => {
        const first = competition.events[0];
        const last = competition.events[competition.events.length - 1];
        return {
            id: competition.id,
            label: competition.shortName,
            sublabel: `${first.displayDate} – ${last.displayDate}`,
            periodLabel: '',
            color: cc(competition, 'color'),
            start: first.date,
            end: last.endDate || last.date,
            milestones: competition.events.map(event => ({
                id: event.id,
                date: event.date,
                label: event.shortLabel,
                caption: shortDate(event.displayDate),
                meta: event.displayTime || undefined,
                placement: event.laneOffset === -1 ? 'above' : 'below',
                shape: event.isFinal ? 'diamond' : 'dot',
                flag: event.discrepancy ? { text: '!', title: prevInfoText(event) } : undefined
            }))
        };
    });
}

/** A bekapcsolt versenyek eseményei az időszűrővel, időrendben. */
function visibleEvents(state) {
    const items = [];
    activeCompetitions(state.active).forEach(competition => competition.events.forEach(event => items.push({ competition, event })));
    const filtered = state.timeFilter === 'upcoming' ? items.filter(item => !isPast(item.event.date)) : items;
    return filtered.sort((a, b) => a.event.date.localeCompare(b.event.date));
}

/** Egy elem az időrendi listában. */
function eventListItem(competition, event, selectedId) {
    const isOver = isPast(event.date);
    return {
        id: event.id,
        colorStyle: compVars(competition),
        cssClass: 'cmp-item' + (isOver ? ' is-past' : '') + (event.id === selectedId ? ' is-selected' : ''),
        dateBoxClass: 'cmp-datebox' + (event.isFinal ? ' is-final' : ''),
        date: shortDate(event.displayDate),
        hasTime: !!event.displayTime,
        time: event.displayTime || '',
        year: event.date.slice(0, 4),
        isFinal: !!event.isFinal,
        competitionName: competition.shortName,
        hasDiscrepancy: !!event.discrepancy,
        discrepancyNote: event.discrepancy ? prevInfoText(event) : '',
        title: event.title,
        description: event.description,
        statusText: isOver ? 'Lejárt' : formatRelativeDays(event.date),
        statusClass: 'badge cmp-pill is-fixed' + (isOver ? '' : ' is-ok'),
        location: event.location,
        hasLink: !!event.linkUrl && !event.linkProtected,
        hasSecretLink: !!event.linkUrl && !!event.linkProtected,
        linkUrl: event.linkUrl || '',
        linkLabel: event.linkLabel || 'Megnyitás',
        canAddToCalendar: !isOver
    };
}

/** A kiválasztott esemény részletei (az oldalsó panelben és a felugró ablakban). */
function selectedEventDetails(selectedId) {
    const found = findEventById(selectedId);
    if (!found) return null;
    const { comp: competition, ev: event } = found;
    const isOver = isPast(event.date);
    return {
        id: event.id,
        colorStyle: compVars(competition),
        competitionName: competition.shortName,
        teamLogos: (event.teams || [])
            .map(name => (competition.details.ourTeams || []).find(team => team.name === name))
            .filter(team => team && team.logo)
            .map(team => ({ name: team.name, logo: team.logo, logoFull: team.logoFull || team.logo, alt: team.name + ' csapat logója' })),
        title: (event.isFinal ? '🏆 ' : '') + event.title,
        date: event.displayDate,
        hasTime: !!event.displayTime,
        time: event.displayTime || '',
        location: event.location,
        isEndEstimated: !!event.endEstimated,
        hasDiscrepancy: !!event.discrepancy,
        discrepancyNote: event.discrepancy ? prevInfoText(event) : '',
        description: event.description,
        hasDocuments: !!(event.documents && event.documents.length),
        documents: (event.documents || []).map(documentRow),
        host: event.host || null,
        hasLink: !!event.linkUrl && !event.linkProtected,
        hasSecretLink: !!event.linkUrl && !!event.linkProtected,
        linkUrl: event.linkUrl || '',
        linkLabel: '🔗 ' + (event.linkLabel || 'Hivatkozás megnyitása'),
        canAddToCalendar: !isOver,
        statusText: isOver ? 'Már elmúlt' : formatRelativeDays(event.date),
        statusClass: 'badge cmp-pill' + (isOver ? '' : ' is-ok')
    };
}

/** Egy versenykiírás-kártya (kiknek szól, csapatok, fordulók, díjazás, linkek). */
function competitionInfo(competition) {
    const details = competition.details;
    return {
        id: competition.id,
        colorStyle: compVars(competition),
        competitionName: competition.shortName,
        name: competition.name,
        organizer: competition.organizer,
        address: competition.address,
        participants: details.participants,
        hasTeams: !!details.ourTeams,
        teamsTitle: details.ourTeams ? `Csapataink (${details.ourTeams.length} csapat)` : '',
        teams: details.ourTeams || [],
        hasCategories: !!details.categories,
        categories: details.categories || [],
        hasTopic: !details.categories && !!details.theme,
        topic: details.theme || '',
        rounds: details.roundsSummary,
        prizes: details.prizes,
        links: details.links.map(link => ({
            label: `${link.primary ? '🔗' : '🌐'} ${link.label}`,
            cssClass: 'link cmp-cta ' + (link.primary ? 'is-solid' : 'is-quiet'),
            url: link.url
        })),
        contacts: '✉️ ' + details.contacts
    };
}

/** A versenyenkénti letöltések (js/downloads.js DOWNLOADS) a dokumentumlista közös alakjában. */
function downloadGroups() {
    return DOWNLOADS.map(group => ({
        id: group.id,
        name: group.name,
        colorStyle: `--c-color:${group.color}`,
        documents: group.documents.map(file => ({ title: file.title, description: file.description || '', href: file.href, sizeText: `PDF, ${file.sizeKb} KB` }))
    }));
}

/** A „Workshop projektek” kártyák adatai (js/data.js WORKSHOP_PROJECTS), a Radnóti versenyszínével. */
function workshopProjectCards() {
    const competition = competitions.find(c => c.id === 'radnoti');
    return WORKSHOP_PROJECTS.map(project => ({
        id: project.id,
        colorStyle: compVars(competition),
        title: project.title,
        team: project.team,
        logo: project.logo,
        logoFull: project.logoFull || project.logo,
        hasImage: !!project.image,
        image: project.image || '',
        imageFull: project.imageFull || project.image || '',
        teamInfo: project.teamInfo,
        summary: project.summary,
        hasGame: !!project.gameUrl,
        gameUrl: project.gameUrl || '',
        eventId: project.eventId,
        dateText: project.date,
        documents: project.docs.map(documentRow),
        host: project.host || null
    }));
}

/** Egy eredménykártya (js/data.js RESULTS): táblázat a helyezésekkel, a saját csapataink kiemelve. */
function resultCard(result) {
    const competition = competitions.find(c => c.id === result.competitionId);
    const ourTeams = (competition.details.ourTeams || []);
    const ourTeamOf = name => ourTeams.find(team => team.name.toLowerCase() === name.toLowerCase());
    const medals = { 1: '🥇', 2: '🥈', 3: '🥉' };
    const rows = result.rows.map(row => {
        const ours = ourTeamOf(row.team);
        return {
            key: row.team,
            cssClass: 'cmp-result-row' + (row.place <= 3 ? ' is-podium is-place-' + row.place : '') + (ours ? ' is-ours' : ''),
            place: row.place + '.',
            medal: medals[row.place] || '',
            team: row.team,
            isOurs: !!ours,
            logo: ours && ours.logo ? ours.logo : '',
            cells: row.scores.map((value, index) => ({ key: 'c' + index, value })),
            total: row.total
        };
    });
    const highlights = rows.filter(row => row.isOurs).map(row => ({
        key: row.team,
        text: `${row.medal ? row.medal + ' ' : ''}${row.team}: ${row.place} hely, ${row.total} pont`
    }));
    return {
        id: result.id,
        colorStyle: compVars(competition),
        competitionName: competition.shortName,
        title: result.title,
        date: result.date,
        eventId: result.eventId || '',
        hasEvent: !!result.eventId,
        meta: `${result.rows.length} csapat`,
        hasImage: !!result.image,
        image: result.image || '',
        imageFull: result.imageFull || result.image || '',
        imageCaption: `${competition.shortName}, ${result.title}`,
        columns: result.columns.map((text, index) => ({ key: 'h' + index, text })),
        rows,
        hasHighlights: highlights.length > 0,
        highlights
    };
}

/**
 * A származtatott állapot szabályai (createDOMBlocks buildUI `derive` beállítás): kulcs → { deps, fn }.
 * A `deps` a forrás-útvonalak, az `fn` a teljes állapotból számol.
 */
const DERIVED = {
    // fejléc
    themeLabel: { deps: ['theme'], fn: state => (state.theme === 'dark' ? '☀️ Világos mód' : '🌙 Sötét mód') },
    menuButton: {
        deps: ['menuOpen'],
        fn: state => ({
            ariaLabel: state.menuOpen ? 'Menü bezárása' : 'Menü megnyitása',
            icon: state.menuOpen ? ICONS.close : ICONS.menu,
            controlsClass: state.menuOpen ? 'is-open' : ''
        })
    },
    todayInRange: { deps: [], fn: () => isTodayWithinTimeline() },

    // versenykapcsolók és idővonal
    competitions: { deps: ['active', 'theme'], fn: state => competitions.map(competition => competitionSummary(competition, state.active)) },
    timelineRows: { deps: ['active', 'theme'], fn: state => timelineRows(state.active) },

    // kiválasztott esemény
    selectedEvent: { deps: ['selectedId', 'theme'], fn: state => selectedEventDetails(state.selectedId) },
    selectedStatus: {
        deps: ['selectedId'],
        fn: state => {
            const event = selectedEventDetails(state.selectedId);
            return event ? { text: event.statusText, cssClass: event.statusClass } : { text: 'Részletek', cssClass: 'badge cmp-pill' };
        }
    },

    // időrendi lista
    events: {
        deps: ['active', 'timeFilter', 'selectedId', 'theme'],
        fn: state => visibleEvents(state).map(item => eventListItem(item.competition, item.event, state.selectedId))
    },
    timeFilterButtons: {
        deps: ['timeFilter'],
        fn: state => ({
            allClass: 'cmp-seg-btn' + (state.timeFilter === 'all' ? ' is-active' : ''),
            upcomingClass: 'cmp-seg-btn' + (state.timeFilter === 'upcoming' ? ' is-active' : '')
        })
    },

    // versenykiírások
    competitionInfos: { deps: ['active', 'theme'], fn: state => activeCompetitions(state.active).map(competitionInfo) },
    detailsToggle: {
        deps: ['detailsOpen'],
        fn: state => ({
            text: state.detailsOpen ? 'Részletek elrejtése' : 'Részletek megjelenítése',
            cssClass: 'cmp-toggle-btn' + (state.detailsOpen ? '' : ' is-closed')
        })
    },

    // eredmények (js/data.js RESULTS)
    results: { deps: ['theme'], fn: () => RESULTS.map(resultCard) }
};

/** Az "Újdonságok" ablak adatai: a látogató által még nem látott bejegyzések. */
function whatsNewData() {
    const empty = { show: false, version: '', hasMultipleEntries: false, entries: [] };
    if (typeof CHANGELOG === 'undefined' || !CHANGELOG.length) return empty;
    const compareVersions = (a, b) => {
        const left = String(a).split('.').map(Number), right = String(b).split('.').map(Number);
        for (let i = 0; i < Math.max(left.length, right.length); i++) {
            const diff = (left[i] || 0) - (right[i] || 0);
            if (diff !== 0) return diff;
        }
        return 0;
    };
    const entries = CHANGELOG.slice().sort((x, y) => compareVersions(y.version, x.version));
    let acceptedVersion = null;
    try {
        const saved = JSON.parse(localStorage.getItem('whatsNewAccepted'));
        if (saved && typeof saved.version === 'string') acceptedVersion = saved.version;
    } catch (e) { /* localStorage nem elérhető vagy sérült: minden betöltéskor megjelenik */ }
    const unseen = acceptedVersion === null ? entries : entries.filter(entry => compareVersions(entry.version, acceptedVersion) > 0);
    return { show: unseen.length > 0, version: entries[0].version, hasMultipleEntries: unseen.length > 1, entries: unseen };
}
