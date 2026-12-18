// The share code. It carries one person's details and answers (or both sets,
// for the result code) inside a short string that never leaves the device:
// no request, no server, no storage. Whoever holds the code can read what is
// inside it, which is exactly why the app says so out loud.
//
// Each person's code also carries how they described the relationship, because
// the questions the second person is asked depend on both descriptions.

import { QUESTIONS, type RelType } from './data';

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const VERSION = 1;
const TYPES: RelType[] = ['marriage', 'engagement', 'friendship', 'work', 'unnamed', 'father', 'mother'];

export type Gender = 'm' | 'f';

export interface CodePerson {
    y: number;
    m: number;
    d: number;
    g: Gender;
    type: RelType;
}

export interface CodePayload {
    p1: CodePerson;
    a1: number[];
    p2?: CodePerson;
    a2?: number[];
}

function push(bits: number[], value: number, width: number): void {
    for (let i = width - 1; i >= 0; i -= 1) bits.push((value >> i) & 1);
}

function take(bits: number[], cursor: { at: number }, width: number): number {
    let value = 0;
    for (let i = 0; i < width; i += 1) {
        value = (value << 1) | (bits[cursor.at] || 0);
        cursor.at += 1;
    }
    return value;
}

function pushPerson(bits: number[], p: CodePerson): void {
    push(bits, p.y - 1900, 8);
    push(bits, p.m, 4);
    push(bits, p.d, 5);
    push(bits, p.g === 'f' ? 1 : 0, 1);
    push(bits, Math.max(0, TYPES.indexOf(p.type)), 3);
}

function takePerson(bits: number[], cursor: { at: number }): CodePerson {
    const y = take(bits, cursor, 8) + 1900;
    const m = take(bits, cursor, 4);
    const d = take(bits, cursor, 5);
    const g: Gender = take(bits, cursor, 1) ? 'f' : 'm';
    const type = TYPES[take(bits, cursor, 3)] || 'unnamed';
    return { y, m, d, g, type };
}

function bitsToSymbols(bits: number[]): string {
    const padded = bits.slice();
    while (padded.length % 5 !== 0) padded.push(0);
    let out = '';
    for (let i = 0; i < padded.length; i += 5) {
        let value = 0;
        for (let j = 0; j < 5; j += 1) value = (value << 1) | padded[i + j];
        out += ALPHABET[value];
    }
    return out;
}

function symbolsToBits(text: string): number[] {
    const bits: number[] = [];
    for (const char of text) {
        const value = ALPHABET.indexOf(char);
        if (value < 0) return [];
        for (let i = 4; i >= 0; i -= 1) bits.push((value >> i) & 1);
    }
    return bits;
}

// The check is a CRC-16 (poly 0x1021) computed straight over the body bits, so
// it does not care how the bits are grouped into bytes. A single wrong
// character is a burst of at most five bits, and a 16-bit CRC catches every
// burst up to sixteen bits long, so no single wrong character can pass.
const CHECK_BITS = 16;
const CHECK_SYMBOLS = 4; // 16 bits of check plus four zero bits: whole symbols, no padding after.

function crc16(bits: number[]): number {
    let crc = 0xffff;
    for (const bit of bits) {
        const top = (crc >> 15) & 1;
        crc = (crc << 1) & 0xffff;
        if (top ^ bit) crc ^= 0x1021;
    }
    return crc;
}

/** True when the body is exactly the fields plus zero padding to a whole symbol. */
function fitsBody(body: number[], used: number): boolean {
    const pad = (5 - (used % 5)) % 5;
    if (body.length !== used + pad) return false;
    for (let i = used; i < body.length; i += 1) if (body[i]) return false;
    return true;
}

function daysInMonth(year: number, month: number): number {
    if (month === 2) {
        const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
        return leap ? 29 : 28;
    }
    return [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] || 0;
}

function validDate(p: CodePerson): boolean {
    if (p.m < 1 || p.m > 12) return false;
    if (p.d < 1 || p.d > daysInMonth(p.y, p.m)) return false;
    return true;
}

/** Groups of four, separated by a dash, for reading out loud. */
export function formatCode(code: string): string {
    return code.replace(/(.{4})/g, '$1-').replace(/-$/, '');
}

/** Accepts anything a person might type: lower case, spaces, dashes, O for 0, I or L for 1. */
export function normalizeCode(input: string): string {
    return input
        .toUpperCase()
        .replace(/[\s-]+/g, '')
        .replace(/O/g, '0')
        .replace(/[IL]/g, '1')
        .replace(/[^0-9A-Z]/g, '');
}

export function encodePayload(payload: CodePayload): string {
    const bits: number[] = [];
    push(bits, VERSION, 4);
    push(bits, payload.p2 && payload.a2 ? 1 : 0, 1);
    pushPerson(bits, payload.p1);
    for (const answer of payload.a1) push(bits, answer, 2);
    if (payload.p2 && payload.a2) {
        pushPerson(bits, payload.p2);
        for (const answer of payload.a2) push(bits, answer, 2);
    }
    // Pad the body to whole symbols first, then hang the check on the end as
    // whole symbols. Nothing is padded after the check, so decode always reads
    // the check from exactly the same place.
    const body = bits.slice();
    while (body.length % 5 !== 0) body.push(0);
    const check = crc16(body);
    for (let i = CHECK_BITS - 1; i >= 0; i -= 1) body.push((check >> i) & 1);
    for (let i = CHECK_BITS; i < CHECK_SYMBOLS * 5; i += 1) body.push(0);
    return bitsToSymbols(body);
}

export function decodePayload(input: string): CodePayload | null {
    const text = normalizeCode(input);
    if (text.length < 8) return null;
    const bits = symbolsToBits(text);
    if (!bits.length || bits.length % 5 !== 0) return null;

    const checkBits = CHECK_SYMBOLS * 5;
    if (bits.length <= checkBits + 20) return null;
    const body = bits.slice(0, bits.length - checkBits);
    const checkAt = bits.length - checkBits;
    const expected = take(bits, { at: checkAt }, CHECK_BITS);
    for (let i = checkAt + CHECK_BITS; i < bits.length; i += 1) if (bits[i]) return null;
    if (crc16(body) !== expected) return null;

    const cursor = { at: 0 };
    if (take(body, cursor, 4) !== VERSION) return null;
    const hasBoth = take(body, cursor, 1) === 1;
    const p1 = takePerson(body, cursor);
    if (!validDate(p1)) return null;
    const count1 = QUESTIONS[p1.type].length;
    const a1: number[] = [];
    for (let i = 0; i < count1; i += 1) a1.push(take(body, cursor, 2));
    if (a1.some((value) => value > 3)) return null;

    if (!hasBoth) return fitsBody(body, cursor.at) ? { p1, a1 } : null;

    const p2 = takePerson(body, cursor);
    if (!validDate(p2)) return null;
    const count2 = QUESTIONS[p2.type].length;
    const a2: number[] = [];
    for (let i = 0; i < count2; i += 1) a2.push(take(body, cursor, 2));
    if (a2.some((value) => value > 3)) return null;
    if (!fitsBody(body, cursor.at)) return null;
    return { p1, a1, p2, a2 };
}
