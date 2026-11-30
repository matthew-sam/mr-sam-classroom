/*
 * FILE: core/math.js
 * DOES: Mathematical utilities and graph candidate selection.
 * CHANGE HERE: Edit when changing slope fractions, randomization helpers, valid grid points, or equation formatting.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

'use strict';
const $ = id => document.getElementById(id);
let current = null, studentProblems = [], studentAnswers = [], studentSettings = null, currentQuestion = 0;
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', NS = 'http://www.w3.org/2000/svg';
// Create repeatable random values from a seed so a class code recreates its worksheet.
function rngFrom(seed) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6D2B79F5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}
function randint(r, a, b) {
    return a + Math.floor(r() * (b - a + 1))
}
function gcd(a, b) {
    while (b) {
        [a, b] = [b, a % b]
    }
    return Math.abs(a)
}
function shuffle(r, arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = randint(r, 0, i);
        [arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
}
function formatEquation(p) {
    if (p.verticalX !== undefined) return 'x = ' + String(p.verticalX).replace('-', '−');
    const { n, d, b } = p;
    let term = '';
    if (n !== 0) {
        if (d === 1) term = (n === 1 ? '' : n === -1 ? '−' : String(n).replace('-', '−')) + 'x'; else term = (n < 0 ? '−' : '') + '<span class="fraction" aria-label="' + Math.abs(n) + ' over ' + d + '"><span class="numerator">' + Math.abs(n) + '</span><span class="denominator">' + d + '</span></span>x'
    }
    return 'y = ' + (n === 0 ? String(b) : term + (b > 0 ? ' + ' + b : b < 0 ? ' − ' + Math.abs(b) : ''))
}
function allowedSlopes(mask) {
    // Bit 64 marks independent sign/form settings; legacy masks retain their original meaning.
    const explicit = !!(mask & 64);
    let slopes = [];
    for (let n = -4; n <= 4; n++) {
        if (((!explicit || (mask & 32)) && ((n > 0 && (mask & 1)) || (n < 0 && (mask & 2)))) || (n === 0 && (mask & 8))) slopes.push({ n, d: 1 })
    }
    if (mask & 4) {
        for (let d = 2; d <= 5; d++)for (let n = -4; n <= 4; n++) {
            if (n !== 0 && gcd(Math.abs(n), d) === 1 && (!explicit || (n > 0 ? mask & 1 : mask & 2))) slopes.push({ n, d })
        }
    }
    return slopes
}
function bValues(mode, grid) {
    let out = [];
    let max = Math.min(6, grid - 1);
    for (let b = -max; b <= max; b++) {
        if (mode === 1 && b <= 0 || mode === 2 && b >= 0 || mode === 3 && b !== 0) continue;
        out.push(b)
    }
    return out
}
// Exact point membership for both ordinary and vertical graph equations.
function graphPointMatches(p, point) {
    const [x, y] = point;
    return p.verticalX !== undefined ? x === p.verticalX : y * p.d === p.n * x + p.d * p.b;
}
function validPoints(p, g) {
    let arr = [];
    for (let x = -g; x <= g; x++) {
        let y = p.n * x / p.d + p.b;
        if (Number.isInteger(y) && Math.abs(y) <= g) arr.push([x, y])
    }
    return arr
}
function graphCandidates(s) {
    let out = [];
    for (const slope of allowedSlopes(s.mask)) for (const b of (s.version === 7 ? (s.intercepts === 3 ? [0] : Array.from({ length: 2 * s.grid - 1 }, (_, i) => i - (s.grid - 1))) : bValues(s.intercepts, s.grid))) {
        let p = { ...slope, b };
        if (validPoints(p, s.grid).length >= 2) out.push({ ...p, type: 'graph' })
    }
    return out
}
// V3 problem generator is preserved for all previously issued 24-character codes.
