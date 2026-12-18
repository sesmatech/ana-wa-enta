// Saved readings live on this device only: window.localStorage, nothing else.
// No request, no server, no account. If storage is blocked or full the app
// carries on and this module quietly does nothing.

import type { Birth } from './score';
import type { RelType } from './data';
import type { Gender } from './code';

const KEY = 'ana-wa-enta.readings.v1';
const LIMIT = 40;

// When the page is sandboxed without storage (the File frame), localStorage
// throws. The list still works for as long as the page is open, and nothing
// breaks and nothing is said that would scare anyone.
let memory: SavedReading[] = [];

export interface SavedReading {
    id: string;
    at: number;
    type1: RelType;
    type2: RelType;
    p1: Birth;
    p2: Birth;
    g1: Gender;
    g2: Gender;
    label1: string;
    label2: string;
    agreed: number;
    answered: number;
    a1: Record<string, number>;
    a2: Record<string, number>;
}

function store(): Storage | null {
    try {
        const s = window.localStorage;
        const probe = '__ana_wa_enta_probe__';
        s.setItem(probe, '1');
        s.removeItem(probe);
        return s;
    } catch {
        return null;
    }
}

export function storageWorks(): boolean {
    return store() !== null;
}

function isReading(value: unknown): value is SavedReading {
    if (!value || typeof value !== 'object') return false;
    const r = value as Partial<SavedReading>;
    return (
        typeof r.id === 'string' &&
        typeof r.at === 'number' &&
        typeof r.type1 === 'string' &&
        typeof r.type2 === 'string' &&
        !!r.p1 &&
        !!r.p2 &&
        (r.g1 === 'm' || r.g1 === 'f') &&
        (r.g2 === 'm' || r.g2 === 'f') &&
        !!r.a1 &&
        !!r.a2
    );
}

export function loadReadings(): SavedReading[] {
    const s = store();
    if (!s) return memory.slice().sort((a, b) => b.at - a.at);
    try {
        const raw = s.getItem(KEY);
        if (!raw) return [];
        const list = JSON.parse(raw);
        if (!Array.isArray(list)) return [];
        return list.filter(isReading).sort((a, b) => b.at - a.at);
    } catch {
        return [];
    }
}

function write(list: SavedReading[]): void {
    memory = list.slice(0, LIMIT);
    const s = store();
    if (!s) return;
    try {
        s.setItem(KEY, JSON.stringify(list.slice(0, LIMIT)));
    } catch {
        // Full or blocked: the report on screen is unaffected.
    }
}

/** The same two people and the same answers are one reading, not two. */
export function fingerprint(r: Omit<SavedReading, 'id' | 'at'>): string {
    const answers = (a: Record<string, number>) =>
        Object.keys(a)
            .sort()
            .map((k) => `${k}${a[k]}`)
            .join('');
    return [
        r.type1,
        r.type2,
        `${r.p1.y}-${r.p1.m}-${r.p1.d}`,
        `${r.p2.y}-${r.p2.m}-${r.p2.d}`,
        answers(r.a1),
        answers(r.a2),
    ].join('|');
}

export function saveReading(r: Omit<SavedReading, 'id' | 'at'>): SavedReading[] {
    const list = loadReadings();
    const key = fingerprint(r);
    const existing = list.find((item) => fingerprint(item) === key);
    if (existing) {
        // Same reading again: keep its place, refresh the date shown.
        const next = list.map((item) => (item.id === existing.id ? { ...item, at: Date.now() } : item));
        write(next);
        return next.sort((a, b) => b.at - a.at);
    }
    const entry: SavedReading = { ...r, id: `r-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, at: Date.now() };
    const next = [entry, ...list];
    write(next);
    return next.sort((a, b) => b.at - a.at);
}

export function deleteReading(id: string): SavedReading[] {
    const next = loadReadings().filter((item) => item.id !== id);
    write(next);
    return next;
}

export function clearReadings(): SavedReading[] {
    memory = [];
    const s = store();
    if (s) {
        try {
            s.removeItem(KEY);
        } catch {
            // nothing to do
        }
    }
    return [];
}
