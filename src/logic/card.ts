// The report as a picture. Everything is drawn here, on the device, with the
// canvas API: no network, no fonts fetched, no image hosted anywhere. The same
// reading always produces the same card.

import type { Reading } from './reading';
import { WIN_PATH, ANA_PATH, WIN_TRANSFORM, ANA_TRANSFORM, RULE } from '../brand/wordmark';

const CREAM = '#fff7f1';
const GOLD = '#dfa864';
const NAVY = '#111a30';

const W = 540; // logical width; the file is drawn at 2x for a crisp image
const SCALE = 2;
const M = 40; // side margin

const FONT_BODY = '"Noto Sans Arabic", "KBR Melange Grotesk", -apple-system, "Helvetica Neue", Arial, sans-serif';
const FONT_DISPLAY = '"Noto Naskh Arabic", "Aime", Georgia, serif';

function font(size: number, weight = 400, family = FONT_BODY): string {
    return `${weight} ${size}px ${family}`;
}

/** Parses the small transform strings the wordmark ships with: translate(x,y) scale(s). */
function parseTransform(text: string): { tx: number; ty: number; s: number } {
    const t = /translate\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)/.exec(text);
    const s = /scale\(\s*(-?[\d.]+)\s*\)/.exec(text);
    return { tx: t ? Number(t[1]) : 0, ty: t ? Number(t[2]) : 0, s: s ? Number(s[1]) : 1 };
}

/** The wordmark, drawn from its outlines and cropped to what it actually covers. */
function markCanvas(): HTMLCanvasElement {
    const k = 0.6;
    const src = document.createElement('canvas');
    src.width = Math.ceil(3609.29 * k);
    src.height = Math.ceil(2187.2 * k);
    const ctx = src.getContext('2d');
    if (!ctx) return src;
    ctx.scale(k, k);
    ctx.translate(26, 1165);
    ctx.fillStyle = CREAM;

    const win = parseTransform(WIN_TRANSFORM);
    ctx.save();
    ctx.translate(win.tx, win.ty);
    ctx.scale(win.s, win.s);
    ctx.fill(new Path2D(WIN_PATH));
    ctx.restore();

    const ana = parseTransform(ANA_TRANSFORM);
    ctx.save();
    ctx.translate(ana.tx, ana.ty);
    ctx.scale(ana.s, ana.s);
    ctx.fill(new Path2D(ANA_PATH));
    ctx.restore();

    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 17;
    ctx.lineCap = 'round';
    ctx.stroke(new Path2D(RULE));

    const data = ctx.getImageData(0, 0, src.width, src.height).data;
    let minX = src.width;
    let minY = src.height;
    let maxX = 0;
    let maxY = 0;
    for (let y = 0; y < src.height; y += 1) {
        for (let x = 0; x < src.width; x += 1) {
            if (data[(y * src.width + x) * 4 + 3] > 8) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
    }
    if (maxX <= minX || maxY <= minY) return src;

    const out = document.createElement('canvas');
    out.width = maxX - minX + 2;
    out.height = maxY - minY + 2;
    const octx = out.getContext('2d');
    if (octx) octx.drawImage(src, minX - 1, minY - 1, out.width, out.height, 0, 0, out.width, out.height);
    return out;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
    const words = text.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let line = '';
    for (const word of words) {
        const next = line ? `${line} ${word}` : word;
        if (!line || ctx.measureText(next).width <= maxWidth) {
            line = next;
        } else {
            lines.push(line);
            line = word;
        }
    }
    if (line) lines.push(line);
    return lines;
}

interface Paint {
    ctx: CanvasRenderingContext2D;
    y: number;
    mark: HTMLCanvasElement;
}

function text(p: Paint, value: string, opts: {
    size: number;
    weight?: number;
    family?: string;
    color?: string;
    lineHeight?: number;
    align?: 'right' | 'center';
    gap?: number;
}): void {
    const { ctx } = p;
    ctx.font = font(opts.size, opts.weight ?? 400, opts.family ?? FONT_BODY);
    ctx.fillStyle = opts.color ?? CREAM;
    ctx.textAlign = opts.align ?? 'right';
    ctx.textBaseline = 'alphabetic';
    const x = opts.align === 'center' ? W / 2 : W - M;
    const lines = wrap(ctx, value, W - M * 2);
    const lh = opts.lineHeight ?? opts.size * 1.55;
    for (const line of lines) {
        p.y += lh;
        ctx.fillText(line, x, p.y - lh * 0.28);
    }
    p.y += opts.gap ?? 0;
}

function block(p: Paint, label: string, title: string, line: string): void {
    text(p, label, { size: 14, color: GOLD, gap: 4 });
    text(p, title, { size: 23, weight: 600, lineHeight: 34, gap: 2 });
    text(p, line, { size: 18, color: 'rgba(255,247,241,0.82)', lineHeight: 29, gap: 26 });
}

function paint(p: Paint, reading: Reading): number {
    const { ctx } = p;
    ctx.direction = 'rtl';

    // The mark, centred, at a fixed width.
    const markW = 190;
    const markH = (p.mark.height / p.mark.width) * markW;
    ctx.drawImage(p.mark, (W - markW) / 2, p.y, markW, markH);
    p.y += markH + 26;

    text(p, 'قراءة في اللي بينكم', { size: 15, color: GOLD, align: 'center', gap: 10 });

    text(p, `${reading.agreed} من ${reading.answered}`, {
        size: 64,
        weight: 600,
        family: FONT_DISPLAY,
        align: 'center',
        lineHeight: 74,
    });
    text(p, 'حاجات بتتفقوا فيها', { size: 17, color: 'rgba(255,247,241,0.72)', align: 'center', gap: 22 });

    // A thin gold rule, the same quiet line as under the mark.
    ctx.strokeStyle = 'rgba(223,168,100,0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 60, p.y);
    ctx.lineTo(W / 2 + 60, p.y);
    ctx.stroke();
    p.y += 30;

    if (reading.closest) block(p, 'أقرب حاجة بينكم', reading.closest.label, reading.closest.line);
    if (reading.hardest) block(p, 'أكتر حاجة محتاجة كلام', reading.hardest.label, reading.hardest.line);

    if (reading.prescription.length) {
        text(p, 'الروشتة', { size: 15, color: GOLD, gap: 8 });
        for (const item of reading.prescription) {
            const startY = p.y;
            ctx.font = font(14, 600);
            const labelH = 22;
            p.y += labelH;
            ctx.fillStyle = 'rgba(223,168,100,0.92)';
            ctx.textAlign = 'right';
            ctx.fillText(item.label, W - M - 34, p.y - 6);

            // The number sits to the right of the text, as in the app.
            ctx.beginPath();
            ctx.arc(W - M - 15, startY + 12, 11, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(223,168,100,0.16)';
            ctx.fill();
            ctx.fillStyle = GOLD;
            ctx.font = font(12, 600);
            ctx.textAlign = 'center';
            ctx.fillText(String(reading.prescription.indexOf(item) + 1), W - M - 15, startY + 16);

            ctx.font = font(17);
            ctx.fillStyle = CREAM;
            ctx.textAlign = 'right';
            const lines = wrap(ctx, item.line, W - M * 2 - 34);
            for (const line of lines) {
                p.y += 26;
                ctx.fillText(line, W - M - 34, p.y - 7);
            }
            p.y += 16;
        }
    }

    // Footer: what this is, and what it is not.
    p.y += 8;
    ctx.strokeStyle = 'rgba(255,247,241,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(M, p.y);
    ctx.lineTo(W - M, p.y);
    ctx.stroke();
    p.y += 22;
    text(p, 'القراءة دي من إجاباتكم انتوا، مش تشخيص ومش بديل عن متخصص.', {
        size: 13,
        color: 'rgba(255,247,241,0.62)',
        align: 'center',
        lineHeight: 22,
        gap: 2,
    });
    text(p, 'ولو اللي بينكم أكبر من كده، متخصص هيساعد أكتر.', {
        size: 13,
        color: 'rgba(255,247,241,0.62)',
        align: 'center',
        lineHeight: 22,
        gap: 18,
    });
    return p.y;
}

function background(ctx: CanvasRenderingContext2D, height: number): void {
    const g = ctx.createLinearGradient(0, 0, 0, height);
    g.addColorStop(0, NAVY);
    g.addColorStop(0.62, '#1b1830');
    g.addColorStop(1, '#3c1c24');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, height);

    const glow = ctx.createRadialGradient(W / 2, 150, 10, W / 2, 150, 320);
    glow.addColorStop(0, 'rgba(223,168,100,0.16)');
    glow.addColorStop(1, 'rgba(223,168,100,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, height);
}

/** Draws the report as a PNG. Resolves with the blob; rejects only if canvas is missing. */
export async function renderReportImage(reading: Reading): Promise<Blob> {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;

    const mark = markCanvas();
    const tall = 3600; // generous; the picture is cropped to what was drawn

    // Draw once on a tall transparent canvas so the real height comes from the
    // drawing itself, never from a second measuring pass that could disagree.
    const draft = document.createElement('canvas');
    draft.width = Math.round(W * SCALE);
    draft.height = Math.round(tall * SCALE);
    const dctx = draft.getContext('2d');
    if (!dctx) throw new Error('canvas unavailable');
    dctx.scale(SCALE, SCALE);
    const end = paint({ ctx: dctx, y: 40, mark }, reading);
    const height = Math.ceil(end + 34);

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(W * SCALE);
    canvas.height = Math.round(height * SCALE);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas unavailable');
    ctx.scale(SCALE, SCALE);
    background(ctx, height);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(draft, 0, 0, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);

    return new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error('image failed'));
        }, 'image/png');
    });
}
