// Date arithmetic over the published tables in ./data.
// Nothing here produces a score: the symbolic section only names what the
// traditions say, and the reading itself comes from the couple's own answers.

import { ANIMALS, CNY_MMDD, SIGNS, type ElementKey } from './data';

export interface Birth {
    y: number;
    m: number;
    d: number;
}

export const MONTHS_AR = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

export function formatDate(b: Birth): string {
    return `${b.d} ${MONTHS_AR[b.m - 1]} ${b.y}`;
}

/** Reads a native date input value (yyyy-mm-dd) into numbers. No time zones involved. */
export function parseBirth(value: string): Birth | null {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
    if (!match) return null;
    const y = Number(match[1]);
    const m = Number(match[2]);
    const d = Number(match[3]);
    if (y < 1900 || y > 2099) return null;
    if (m < 1 || m > 12 || d < 1 || d > 31) return null;
    const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
    if (d > daysInMonth) return null;
    return { y, m, d };
}

export function signIndex(b: Birth): number {
    for (let i = 0; i < SIGNS.length; i += 1) {
        const sign = SIGNS[i];
        const [fromMonth, fromDay] = sign.from;
        const [toMonth, toDay] = sign.to;
        if (b.m === fromMonth && b.d >= fromDay) return i;
        if (b.m === toMonth && b.d <= toDay) return i;
    }
    // Every date in the year is covered by the ranges above; this is unreachable.
    return 9;
}

export function elementOf(b: Birth): ElementKey {
    return SIGNS[signIndex(b)].element;
}

/** Life number: the digits of the whole date added until one digit from 1 to 9 is left. */
export function lifeNumber(b: Birth): number {
    const digits = `${b.y}${String(b.m).padStart(2, '0')}${String(b.d).padStart(2, '0')}`;
    let total = 0;
    for (const digit of digits) total += Number(digit);
    while (total > 9) {
        let next = 0;
        for (const digit of String(total)) next += Number(digit);
        total = next;
    }
    return total;
}

export function chineseNewYear(y: number): { m: number; d: number } | null {
    const index = y - 1900;
    if (index < 0 || (index + 1) * 4 > CNY_MMDD.length) return null;
    const m = Number(CNY_MMDD.slice(index * 4, index * 4 + 2));
    const d = Number(CNY_MMDD.slice(index * 4 + 2, index * 4 + 4));
    return { m, d };
}

/** The animal year runs from Chinese New Year, not from 1 January. */
export function animalIndex(b: Birth): number {
    const newYear = chineseNewYear(b.y);
    let lunarYear = b.y;
    if (newYear && (b.m < newYear.m || (b.m === newYear.m && b.d < newYear.d))) {
        lunarYear = b.y - 1;
    }
    return ((lunarYear - 4) % 12 + 12) % 12;
}

export function animalName(i: number): string {
    return ANIMALS[i].ar;
}
