/*
 * FILE: activities/warmup.js
 * DOES: Drag-and-drop vocabulary interactions.
 * CHANGE HERE: Edit term selection, matching interactions or warm-up layout behavior.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

function vocabularySet() {
    const bank = VOCAB_BANKS[studentSettings.warmupBucket] || VOCAB_BANKS.C;
    const r = rngFrom(studentSettings.seed ^ 0x69a1f530);
    const order = bank.map((_, i) => i);
    shuffle(r, order);
    return order.slice(0, 5).map(i => ({ id: String(i), term: bank[i][0], def: bank[i][1] }))
}
function shuffleLesson(a, salt) {
    const r = rngFrom((studentSettings.seed ^ salt) >>> 0);
    shuffle(r, a);
    return a
}

// Pointer-based drag on touch Chromebooks; native drag on mice, tap-to-match on both.
function attachTouchTermDrag(card, termId) {
    let start = null, ghost = null, hover = null;
    const cleanup = () => {
        if (ghost) {
            ghost.remove();
            ghost = null
        }
        if (hover) {
            hover.classList.remove('drop-hover');
            hover = null
        }
        start = null
    };
    card.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' || card.disabled) return;
        start = { id: e.pointerId, x: e.clientX, y: e.clientY, dragging: false };
        card.setPointerCapture?.(e.pointerId)
    });
    card.addEventListener('pointermove', e => {
        if (!start || e.pointerId !== start.id) return;

        if (!start.dragging && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 9) return;

        if (!start.dragging) {
            start.dragging = true;
            ghost = document.createElement('div');
            ghost.className = 'vocab-drag-ghost';
            ghost.textContent = card.textContent;
            document.body.append(ghost)
        }

        e.preventDefault();
        ghost.style.left = e.clientX + 'px';
        ghost.style.top = e.clientY + 'px';

        const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('.vocab-def');

        if (hover && hover !== target) hover.classList.remove('drop-hover');
        hover = target && !target.disabled ? target : null;
        if (hover) hover.classList.add('drop-hover');
    }, { passive: false });
    card.addEventListener('pointerup', e => {
        if (!start || e.pointerId !== start.id) return;
        const wasDragging = start.dragging;
        const target = wasDragging ? document.elementFromPoint(e.clientX, e.clientY)?.closest('.vocab-def') : null;
        cleanup();
        if (wasDragging) {
            e.preventDefault();
            e.stopPropagation();
            if (target && !target.disabled) target.matchVocab?.(termId)
        }
    }, true);
    card.addEventListener('pointercancel', cleanup);
    card.addEventListener('lostpointercapture', () => {
        if (start?.dragging) cleanup()
    });
}
// Draw vocabulary term cards and drop targets for the current five words.
function renderWarmup() {
    const list = vocabularySet(), byId = Object.fromEntries(list.map(x => [x.id, x]));
    $('vocabTerms').replaceChildren();
    $('vocabDefs').replaceChildren();
    const used = new Set(Object.values(warmupMatches));
    for (const item of shuffleLesson([...list], 0x12345)) {
        const b = document.createElement('button');
        b.className = 'vocab-term' + (warmupSelection === item.id ? ' selected' : '') + (used.has(item.id) ? ' used' : '');
        b.textContent = item.term;
        b.draggable = !used.has(item.id);
        b.disabled = used.has(item.id);
        b.dataset.termId = item.id;
        b.onclick = () => {
            warmupSelection = item.id;
            renderWarmup()
        };
        b.ondragstart = e => {
            warmupSelection = item.id;
            e.dataTransfer.setData('text/plain', item.id);
            e.dataTransfer.effectAllowed = 'move'
        };
        attachTouchTermDrag(b, item.id);
        $('vocabTerms').append(b)
    }
    for (const item of shuffleLesson([...list], 0x99887)) {
        const b = document.createElement('button');
        b.className = 'vocab-def' + (warmupMatches[item.id] ? ' matched' : '');
        b.dataset.defId = item.id;
        b.disabled = !!warmupMatches[item.id];
        b.innerHTML = '';
        const t = document.createElement('span');
        t.textContent = item.def;
        b.append(t);
        if (warmupMatches[item.id]) {
            const tag = document.createElement('strong');
            tag.textContent = '✓ ' + byId[item.id].term;
            b.append(tag)
        }
        const match = termId => {
            if (!termId || warmupMatches[item.id]) return;
            if (termId === item.id) {
                warmupMatches[item.id] = termId;
                warmupSelection = null;
                $('vocabMessage').textContent = 'Nice match!';
                renderWarmup();
                safeSave();
                if (Object.keys(warmupMatches).length === list.length) {
                    lessonStage = 'pause';
                    safeSave();
                    showLessonStage();
                }
            } else {
                $('vocabMessage').textContent = 'Try another definition.';
                warmupSelection = null;
                renderWarmup()
            }
        };
        b.onclick = () => match(warmupSelection);
        b.ondragenter = e => {
            e.preventDefault();
            b.classList.add('drop-hover')
        };
        b.ondragleave = () => b.classList.remove('drop-hover');
        b.ondragover = e => {
            e.preventDefault()
        };
        b.ondrop = e => {
            e.preventDefault();
            b.classList.remove('drop-hover');
            match(e.dataTransfer.getData('text/plain'))
        };
        b.matchVocab = match;
        $('vocabDefs').append(b)
    }
    $('warmupStatus').textContent = Object.keys(warmupMatches).length + ' of ' + list.length + ' matched';
}
