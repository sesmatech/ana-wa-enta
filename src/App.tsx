import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Closing, FileCard, Group } from '@instinct/files';
import { Wordmark } from './brand/wordmark';
import { PARTNER_WORD, QUESTIONS, SIGNS, TYPES, sharedQuestions, type RelType } from './logic/data';
import { formatDate, parseBirth, signIndex, type Birth } from './logic/score';
import { computeReading, type Reading, type ReadingInput } from './logic/reading';
import { renderReportImage } from './logic/card';
import { PrintDoc } from './PrintDoc';
import { clearReadings, deleteReading, loadReadings, saveReading, storageWorks, type SavedReading } from './logic/storage';
import { decodePayload, encodePayload, formatCode, type CodePayload, type CodePerson, type Gender } from './logic/code';

type Step = 'welcome' | 'type' | 'details' | 'quiz' | 'share' | 'join' | 'result' | 'saved';

type Answers = Record<string, number>;

const GOLD_ON_LIGHT = '#b8863b';
const GOLD_ON_DARK = '#dfa864';

function cssVars(vars: Record<string, string>): React.CSSProperties {
    return vars as unknown as React.CSSProperties;
}

function parseOrNull(value: string): Birth | null {
    return value ? parseBirth(value) : null;
}

/* ------------------------------------------------------------------ motion */

function useReducedMotion(): boolean {
    const [reduced, setReduced] = useState(false);
    useEffect(() => {
        if (typeof window === 'undefined' || !window.matchMedia) return;
        const query = window.matchMedia('(prefers-reduced-motion: reduce)');
        setReduced(query.matches);
        const listener = (event: MediaQueryListEvent) => setReduced(event.matches);
        if (query.addEventListener) query.addEventListener('change', listener);
        return () => {
            if (query.removeEventListener) query.removeEventListener('change', listener);
        };
    }, []);
    return reduced;
}

const STARS = [
    { l: 8, t: 22, s: 2, dl: 0, du: 7.5, dx: 5, dy: -9 },
    { l: 17, t: 64, s: 3, dl: 1.2, du: 9, dx: -6, dy: -6 },
    { l: 26, t: 12, s: 2, dl: 2.4, du: 8, dx: 4, dy: 7 },
    { l: 34, t: 82, s: 2, dl: 0.6, du: 10, dx: 7, dy: -8 },
    { l: 43, t: 30, s: 3, dl: 3.1, du: 8.5, dx: -5, dy: 6 },
    { l: 52, t: 72, s: 2, dl: 1.8, du: 7, dx: 6, dy: -5 },
    { l: 61, t: 16, s: 2, dl: 2.9, du: 9.5, dx: -7, dy: -7 },
    { l: 69, t: 56, s: 3, dl: 0.9, du: 8, dx: 5, dy: 8 },
    { l: 77, t: 26, s: 2, dl: 2.2, du: 7.5, dx: -4, dy: -9 },
    { l: 84, t: 78, s: 2, dl: 3.6, du: 9, dx: 6, dy: 5 },
    { l: 91, t: 38, s: 3, dl: 1.5, du: 8.2, dx: -6, dy: -6 },
    { l: 96, t: 68, s: 2, dl: 2.7, du: 10, dx: 4, dy: 7 },
    { l: 21, t: 44, s: 2, dl: 4.1, du: 11, dx: 8, dy: -4 },
    { l: 58, t: 90, s: 2, dl: 3.3, du: 9.2, dx: -5, dy: -8 },
];

/** A panel with a slowly drifting ground, a field of soft particles and a glow
 *  that follows the finger. Every layer animates transform/opacity only. */
function LivingPanel(props: { className?: string; children: React.ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);
    const move = (event: React.PointerEvent<HTMLDivElement>) => {
        const element = ref.current;
        if (!element) return;
        const rect = element.getBoundingClientRect();
        element.style.setProperty('--gx', `${event.clientX - rect.left}px`);
        element.style.setProperty('--gy', `${event.clientY - rect.top}px`);
        element.style.setProperty('--glow', '1');
    };
    const leave = () => {
        const element = ref.current;
        if (element) element.style.setProperty('--glow', '0');
    };
    return (
        <div
            ref={ref}
            className={`ar-living ${props.className || ''}`}
            onPointerMove={move}
            onPointerDown={move}
            onPointerLeave={leave}
            onPointerCancel={leave}
        >
            <div className="ar-living-drift" aria-hidden="true" />
            <div className="ar-living-stars" aria-hidden="true">
                {STARS.map((star, index) => (
                    <span
                        key={index}
                        className="ar-star"
                        style={cssVars({
                            '--l': `${star.l}%`,
                            '--t': `${star.t}%`,
                            '--s': `${star.s}px`,
                            '--dl': `${star.dl}s`,
                            '--du': `${star.du}s`,
                            '--dx': `${star.dx}px`,
                            '--dy': `${star.dy}px`,
                        })}
                    />
                ))}
            </div>
            <div className="ar-living-glow" aria-hidden="true" />
            <div className="ar-living-content">{props.children}</div>
        </div>
    );
}

/** A button with a ripple, a press state and a gentle magnetic pull. */
function PressButton(props: React.ButtonHTMLAttributes<HTMLButtonElement> & { magnetic?: boolean }) {
    const { className = '', children, magnetic = true, onPointerDown, onPointerMove, onPointerLeave, ...rest } = props;
    const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
    const counter = useRef(0);
    return (
        <button
            {...rest}
            type="button"
            className={`ar-press ${className}`}
            onPointerDown={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                const id = (counter.current += 1);
                setRipples((list) => [...list.slice(-2), { id, x: event.clientX - rect.left, y: event.clientY - rect.top }]);
                if (onPointerDown) onPointerDown(event);
            }}
            onPointerMove={(event) => {
                if (magnetic) {
                    const rect = event.currentTarget.getBoundingClientRect();
                    const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
                    const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
                    event.currentTarget.style.setProperty('--mgx', `${(dx * 3.2).toFixed(2)}px`);
                    event.currentTarget.style.setProperty('--mgy', `${(dy * 2.6).toFixed(2)}px`);
                }
                if (onPointerMove) onPointerMove(event);
            }}
            onPointerLeave={(event) => {
                event.currentTarget.style.setProperty('--mgx', '0px');
                event.currentTarget.style.setProperty('--mgy', '0px');
                if (onPointerLeave) onPointerLeave(event);
            }}
        >
            {ripples.map((ripple) => (
                <span key={ripple.id} className="ar-ripple" style={{ transform: `translate3d(${ripple.x}px, ${ripple.y}px, 0)` }} aria-hidden="true">
                    <i onAnimationEnd={() => setRipples((list) => list.filter((item) => item.id !== ripple.id))} />
                </span>
            ))}
            <span className="ar-press-label">{children}</span>
        </button>
    );
}

/** Entrance + idle breathing + finger tilt, on separate layers so nothing fights. */
function RiseCard(props: { index: number; className?: string; children: React.ReactNode }) {
    const inner = useRef<HTMLDivElement>(null);
    const tilt = (event: React.PointerEvent<HTMLDivElement>) => {
        const element = inner.current;
        if (!element) return;
        if (event.pointerType !== 'mouse' && event.buttons === 0) return;
        const rect = element.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        element.style.setProperty('--ry', `${((px - 0.5) * 6).toFixed(2)}deg`);
        element.style.setProperty('--rx', `${((0.5 - py) * 6).toFixed(2)}deg`);
        element.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        element.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    };
    const reset = () => {
        const element = inner.current;
        if (!element) return;
        element.style.setProperty('--ry', '0deg');
        element.style.setProperty('--rx', '0deg');
    };
    return (
        <div className="ar-rise" style={{ animationDelay: `${0.42 + props.index * 0.08}s` }}>
            <div className="ar-breathe" style={{ animationDelay: `${1.7 + props.index * 0.13}s` }}>
                <div
                    ref={inner}
                    className={`ar-tilt ${props.className || ''}`}
                    onPointerMove={tilt}
                    onPointerLeave={reset}
                    onPointerCancel={reset}
                >
                    <span className="ar-sheen" aria-hidden="true" />
                    {props.children}
                </div>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------- small parts */

function SunIcon() {
    return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4.1" />
            <path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5L17 7M7 17l-1.5 1.5" />
        </svg>
    );
}

function MoonIcon() {
    return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20.2 14.6A8.3 8.3 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8Z" />
        </svg>
    );
}

function StepBand(props: { step: number; kicker: string; title: string; sub?: string; compact?: boolean }) {
    return (
        <div className={props.compact ? 'ar-band is-compact' : 'ar-band'}>
            <span className="ar-band-orb ar-band-orb-a" aria-hidden="true" />
            <span className="ar-band-orb ar-band-orb-b" aria-hidden="true" />
            <div className="ar-band-in">
                {props.compact ? null : <Wordmark className="ar-band-mark" accent={GOLD_ON_DARK} />}
                <div className="ar-band-copy">
                    <span className="ar-band-kicker">{props.kicker}</span>
                    <h2 className="ar-band-title">{props.title}</h2>
                    {props.sub ? <p className="ar-band-sub">{props.sub}</p> : null}
                </div>
                <div className="ar-rail" aria-hidden="true">
                    {[1, 2, 3].map((n) => (
                        <span key={n} data-on={n === props.step ? 'true' : 'false'} />
                    ))}
                </div>
            </div>
        </div>
    );
}

function PersonCard(props: {
    label: string;
    tone: 'a' | 'b';
    name: string;
    date: string;
    gender: Gender | null;
    onName: (value: string) => void;
    onDate: (value: string) => void;
    onGender: (value: Gender) => void;
}) {
    const birth = parseOrNull(props.date);
    const sign = birth ? SIGNS[signIndex(birth)] : null;
    const id = `date-${props.tone}`;
    return (
        <div className="ar-person" data-tone={props.tone}>
            <div className="ar-person-top">
                <span className="ar-person-badge" aria-hidden="true">
                    {props.tone === 'a' ? <SunIcon /> : <MoonIcon />}
                </span>
                <p className="ar-person-label">{props.label}</p>
                {sign ? (
                    <span className="ar-sign" key={sign.key}>
                        <i data-el={sign.element} aria-hidden="true" />
                        {sign.ar}
                    </span>
                ) : null}
            </div>
            <div className="ar-gender" role="group" aria-label="النوع">
                <PressButton
                    className="ar-gender-opt"
                    data-on={props.gender === 'm'}
                    aria-pressed={props.gender === 'm'}
                    onClick={() => props.onGender('m')}
                >
                    راجل
                </PressButton>
                <PressButton
                    className="ar-gender-opt"
                    data-on={props.gender === 'f'}
                    aria-pressed={props.gender === 'f'}
                    onClick={() => props.onGender('f')}
                >
                    ست
                </PressButton>
            </div>
            <label className="ar-field">
                <span className="ar-field-label">الاسم (اختياري، وبيفضل على جهازك)</span>
                <input
                    className="ar-input"
                    type="text"
                    value={props.name}
                    onChange={(event) => props.onName(event.target.value)}
                    placeholder="اكتب الاسم لو تحب"
                    autoComplete="off"
                />
            </label>
            <label className="ar-field" htmlFor={id}>
                <span className="ar-field-label">تاريخ الميلاد</span>
                {/* The field is RTL like the page. Chrome draws its own Arabic
                    date placeholder mirrored («موي / رهش / ة نس»), so while the
                    field is empty the browser's text is made transparent and the
                    app shows «يوم / شهر / سنة» itself. The value stays ISO. */}
                <span className="ar-date-field">
                    <input
                        id={id}
                        className={props.date ? 'ar-input ar-input-date' : 'ar-input ar-input-date is-empty'}
                        type="date"
                        min="1900-01-01"
                        max="2099-12-31"
                        value={props.date}
                        onChange={(event) => props.onDate(event.target.value)}
                    />
                    {props.date ? null : (
                        <span className="ar-date-hint" aria-hidden="true">يوم / شهر / سنة</span>
                    )}
                </span>
            </label>
            {/* The field itself carries «يوم / شهر / سنة» while it is empty, so
                this line only appears once there is a date to spell out. */}
            {birth ? <p className="ar-person-date">{formatDate(birth)}</p> : null}
        </div>
    );
}

function shareLink(code: string): string {
    // The code rides in the fragment: it never reaches a server and never shows
    // up in a referrer. The pathname keeps it right under a project path on
    // GitHub Pages, with or without a trailing slash.
    if (typeof window === 'undefined') return '';
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}#c=${code}`;
}

function CodePanel(props: { title: string; code: string; note: string; link?: boolean }) {
    const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');
    const [linkState, setLinkState] = useState<'idle' | 'copied' | 'manual'>('idle');
    const codeRef = useRef<HTMLParagraphElement | null>(null);
    const linkRef = useRef<HTMLParagraphElement | null>(null);

    const copyLink = async () => {
        const text = shareLink(props.code);
        try {
            await navigator.clipboard.writeText(text);
            setLinkState('copied');
            window.setTimeout(() => setLinkState('idle'), 2400);
            return;
        } catch {
            // Same fallback as the code: select it so a long press can copy it.
        }
        try {
            const node = linkRef.current;
            if (node) {
                const range = document.createRange();
                range.selectNodeContents(node);
                const selection = window.getSelection();
                selection?.removeAllRanges();
                selection?.addRange(range);
            }
        } catch {
            // nothing to do
        }
        setLinkState('manual');
    };

    const copy = async () => {
        const text = formatCode(props.code);
        try {
            await navigator.clipboard.writeText(text);
            setState('copied');
            window.setTimeout(() => setState('idle'), 2400);
            return;
        } catch {
            // The viewer runs the app inside a frame, where the clipboard is
            // often blocked. Select the code instead so a long press can copy it.
        }
        try {
            const node = codeRef.current;
            if (node) {
                const range = document.createRange();
                range.selectNodeContents(node);
                const selection = window.getSelection();
                selection?.removeAllRanges();
                selection?.addRange(range);
            }
            setState('manual');
        } catch {
            setState('manual');
        }
    };

    return (
        <div className="ar-code">
            <p className="ar-code-label">{props.title}</p>
            {props.link ? (
                <>
                    <p className="ar-code-link" dir="ltr" ref={linkRef}>{shareLink(props.code)}</p>
                    <PressButton className="ar-btn ar-btn-primary ar-btn-glow" onClick={copyLink}>
                        {linkState === 'copied' ? 'اللينك اتنسخ' : linkState === 'manual' ? 'اللينك متحدد' : 'انسخ اللينك'}
                    </PressButton>
                    <p className="ar-code-note">
                        اللي يفتح اللينك ده بيلاقي الكود متكتوب عنده على طول، وبيختار نوع علاقته ويجاوب من غير ما ينسخ حاجة.
                    </p>
                    <p className="ar-code-or">أو ابعت الكود لوحده</p>
                </>
            ) : null}
            <p className="ar-code-value" dir="ltr" ref={codeRef}>{formatCode(props.code)}</p>
            <PressButton className="ar-btn ar-btn-primary ar-btn-glow" onClick={copy}>
                {state === 'copied' ? 'اتنسخ' : state === 'manual' ? 'الكود متحدد' : 'انسخ الكود'}
            </PressButton>
            <p className="ar-code-note">
                {state === 'manual'
                    ? 'النسخ التلقائي مش شغال جوه الصفحة دي. الكود متحدد فوق — امسكه بإيدك وانسخه.'
                    : props.note}
            </p>
        </div>
    );
}

/* --------------------------------------------------------------------- app */

export function App() {
    const [step, setStep] = useState<Step>('welcome');
    const [role, setRole] = useState<'a' | 'b'>('a');
    const [myType, setMyType] = useState<RelType | null>(null);
    const [name, setName] = useState('');
    const [date, setDate] = useState('');
    const [gender, setGender] = useState<Gender | null>(null);
    const [answers, setAnswers] = useState<Answers>({});
    const [quizIndex, setQuizIndex] = useState(0);
    const [partner, setPartner] = useState<{ p: CodePerson; a: Answers } | null>(null);
    const [codeInput, setCodeInput] = useState('');
    const [shot, setShot] = useState<{ url: string; name: string } | null>(null);
    const [shotBusy, setShotBusy] = useState(false);
    const [shotError, setShotError] = useState('');
    const shotRef = useRef<HTMLDivElement | null>(null);
    const [showPrintHelp, setShowPrintHelp] = useState(false);
    const [codeError, setCodeError] = useState('');
    const [error, setError] = useState('');
    const [showResultCode, setShowResultCode] = useState(false);
    const [saved, setSaved] = useState<SavedReading[]>([]);
    const [confirmClear, setConfirmClear] = useState(false);
    const savedOnce = useRef('');

    useEffect(() => {
        setSaved(loadReadings());
    }, []);

    const myBirth = parseOrNull(date);
    const partnerBirth = partner ? ({ y: partner.p.y, m: partner.p.m, d: partner.p.d } as Birth) : null;

    const quiz = useMemo(() => {
        if (!myType) return [];
        if (role === 'b' && partner) return sharedQuestions(partner.p.type, myType);
        return QUESTIONS[myType];
    }, [myType, role, partner]);

    const answeredCount = quiz.filter((question) => answers[question.id] !== undefined).length;

    // One place decides what the reading is built from, so what gets saved and
    // what gets shown can never drift apart.
    const readingInput: ReadingInput | null = useMemo(() => {
        if (!myBirth || !partner || !partnerBirth || !myType) return null;
        const partnerLabel = PARTNER_WORD[partner.p.type][partner.p.g];
        if (role === 'a') {
            return {
                type1: myType,
                p1: myBirth,
                label1: name.trim() || 'أنت',
                a1: answers,
                type2: partner.p.type,
                p2: partnerBirth,
                label2: partnerLabel,
                a2: partner.a,
            };
        }
        return {
            type1: partner.p.type,
            p1: partnerBirth,
            label1: partnerLabel,
            a1: partner.a,
            type2: myType,
            p2: myBirth,
            label2: name.trim() || 'أنت',
            a2: answers,
        };
    }, [myBirth, partner, partnerBirth, role, name, answers, myType]);

    const reading: Reading | null = useMemo(() => {
        if (step !== 'result' || !readingInput) return null;
        return computeReading(readingInput);
    }, [step, readingInput]);

    // Saved on this device as soon as the reading appears. Never blocks it.
    useEffect(() => {
        if (step !== 'result' || !readingInput || !reading || !partner) return;
        const key = `${readingInput.type1}|${readingInput.p1.y}-${readingInput.p1.m}-${readingInput.p1.d}|${reading.agreed}/${reading.answered}`;
        if (savedOnce.current === key) return;
        savedOnce.current = key;
        try {
            setSaved(
                saveReading({
                    type1: readingInput.type1,
                    type2: readingInput.type2,
                    p1: readingInput.p1,
                    p2: readingInput.p2,
                    g1: role === 'a' ? (gender ?? 'm') : partner.p.g,
                    g2: role === 'a' ? partner.p.g : (gender ?? 'm'),
                    label1: readingInput.label1,
                    label2: readingInput.label2,
                    agreed: reading.agreed,
                    answered: reading.answered,
                    a1: readingInput.a1,
                    a2: readingInput.a2,
                }),
            );
        } catch {
            // Storage blocked: the report still shows, nothing scary is said.
        }
    }, [step, readingInput, reading, partner, role, gender]);

    const myAnswers = useMemo(() => {
        if (!myType) return [];
        return QUESTIONS[myType].map((question) => answers[question.id] ?? 0);
    }, [answers, myType]);

    const myCode = useMemo(() => {
        if (!myBirth || !gender || !myType) return '';
        return encodePayload({
            p1: { y: myBirth.y, m: myBirth.m, d: myBirth.d, g: gender, type: myType },
            a1: myAnswers,
        });
    }, [myBirth, gender, myType, myAnswers]);

    const resultCode = useMemo(() => {
        if (!myBirth || !gender || !partner || !myType) return '';
        const me: CodePerson = { y: myBirth.y, m: myBirth.m, d: myBirth.d, g: gender, type: myType };
        const partnerAnswers = QUESTIONS[partner.p.type].map((question) => partner.a[question.id] ?? 0);
        if (role === 'a') {
            return encodePayload({ p1: me, a1: myAnswers, p2: partner.p, a2: partnerAnswers });
        }
        return encodePayload({ p1: partner.p, a1: partnerAnswers, p2: me, a2: myAnswers });
    }, [myBirth, gender, partner, myType, myAnswers, role]);

    async function makeShot() {
        if (!reading || shotBusy) return;
        setShotError('');
        setShotBusy(true);
        try {
            const blob = await renderReportImage(reading);
            if (shot) URL.revokeObjectURL(shot.url);
            setShot({ url: URL.createObjectURL(blob), name: 'ana-wa-enta.png' });
            window.setTimeout(() => shotRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
        } catch {
            setShotError('الصورة مش طلعت. جرّب تاني.');
        } finally {
            setShotBusy(false);
        }
    }

    /** The File frame blocks the print dialog, but it lets us open a window that is
     *  not sandboxed. So the document is written into that window and printed there. */
    function openPrint() {
        const node = document.querySelector('.arp');
        if (!node) return;
        let css = '';
        try {
            css = Array.from(document.styleSheets)
                .map((sheet) => {
                    try {
                        return Array.from(sheet.cssRules)
                            .map((rule) => rule.cssText)
                            .join('\n');
                    } catch {
                        return '';
                    }
                })
                .join('\n');
        } catch {
            css = '';
        }
        const extra = [
            'html,body{background:#fff !important;margin:0;padding:0;}',
            '.file-card{background:#fff !important;padding:0 !important;box-shadow:none !important;}',
            '.ar-page{max-width:none !important;padding:0 !important;margin:0 !important;}',
            '.arp{display:block !important;}',
        ].join('\n');
        const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>أنا وإنت</title><style>${css}\n${extra}</style></head><body><main class="file-card"><div class="ar-page">${node.outerHTML}</div></main></body></html>`;

        const win = window.open('', '_blank');
        if (!win) {
            window.print();
            return;
        }
        win.document.open();
        win.document.write(html);
        win.document.close();
        const go = () => {
            try {
                win.focus();
                win.print();
            } catch {
                /* the tab stays open with the document, which can be printed by hand */
            }
        };
        const fonts = win.document.fonts;
        if (fonts && fonts.ready) fonts.ready.then(() => window.setTimeout(go, 150));
        else window.setTimeout(go, 350);
    }

    function closeShot() {
        if (shot) URL.revokeObjectURL(shot.url);
        setShot(null);
    }

    function openSaved(item: SavedReading) {
        const toDate = (p: { y: number; m: number; d: number }) =>
            `${p.y}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`;
        setRole('a');
        setMyType(item.type1);
        setDate(toDate(item.p1));
        setGender(item.g1);
        setAnswers(item.a1);
        setName(item.label1 === 'أنت' ? '' : item.label1);
        setPartner({ p: { ...item.p2, g: item.g2, type: item.type2 }, a: item.a2 });
        setQuizIndex(0);
        setShowResultCode(false);
        setCodeError('');
        setError('');
        setStep('result');
    }

    function savedTitle(item: SavedReading): string {
        const roleWords = Object.values(PARTNER_WORD).flatMap((byGender) => [byGender.m, byGender.f]);
        const isRole = (label: string) => label === 'أنت' || roleWords.includes(label);
        const typed = [item.label1, item.label2].filter((label) => !isRole(label));
        if (typed.length === 2) return `${typed[0]} و${typed[1]}`;
        if (typed.length === 1) {
            const other = item.label1 === typed[0] ? item.label2 : item.label1;
            return `${typed[0]} و${other}`;
        }
        return `${item.label1} و${item.label2}`;
    }

    function removeSaved(id: string) {
        setSaved(deleteReading(id));
    }

    function wipeSaved() {
        setSaved(clearReadings());
        setConfirmClear(false);
    }

    function reset() {
        setStep('welcome');
        setRole('a');
        setMyType(null);
        setName('');
        setDate('');
        setGender(null);
        setAnswers({});
        setQuizIndex(0);
        setPartner(null);
        setCodeInput('');
        setCodeError('');
        setError('');
        setShowResultCode(false);
        closeShot();
    }

    function startMine() {
        reset();
        setRole('a');
        setStep('type');
    }

    function openJoin() {
        setCodeError('');
        setCodeInput('');
        setStep('join');
    }

    function submitType() {
        if (!myType) {
            setError('اختار من القايمة، عشان الأسئلة تطلع على المقاس.');
            return;
        }
        setError('');
        setStep('details');
    }

    function submitDetails() {
        if (!date) {
            setError('محتاجين تاريخ ميلادك، يوم وشهر وسنة.');
            return;
        }
        if (!myBirth) {
            setError('التاريخ مش مظبوط. اتأكد من اليوم والشهر والسنة.');
            return;
        }
        if (!gender) {
            setError('اختار راجل ولا ست، عشان الكلام يطلع مظبوط.');
            return;
        }
        setError('');
        setQuizIndex(0);
        if (role === 'b' && quiz.length === 0) {
            setStep('result');
            return;
        }
        setStep('quiz');
    }

    function applyPayload(payload: CodePayload): boolean {
        const toDate = (p: CodePerson) => `${p.y}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`;
        const asAnswers = (person: CodePerson, values: number[]): Answers => {
            const map: Answers = {};
            QUESTIONS[person.type].forEach((question, index) => {
                map[question.id] = values[index] ?? 0;
            });
            return map;
        };
        if (!parseOrNull(toDate(payload.p1)) || (payload.p2 && !parseOrNull(toDate(payload.p2)))) {
            setCodeError('الكود فيه تاريخ مش مظبوط.');
            return false;
        }
        if (payload.p2 && payload.a2) {
            // Both sets are inside: the first person is whoever started, so their
            // own fields come back and the reading shows as it was.
            setDate(toDate(payload.p1));
            setGender(payload.p1.g);
            setMyType(payload.p1.type);
            setAnswers(asAnswers(payload.p1, payload.a1));
            setName('');
            setPartner({ p: payload.p2, a: asAnswers(payload.p2, payload.a2) });
            setRole('a');
            setCodeError('');
            setStep('result');
            return true;
        }
        setPartner({ p: payload.p1, a: asAnswers(payload.p1, payload.a1) });
        setRole('b');
        setMyType(null);
        setName('');
        setDate('');
        setGender(null);
        setAnswers({});
        setQuizIndex(0);
        setCodeError('');
        setStep('type');
        return true;
    }

    function submitCode() {
        const payload = decodePayload(codeInput);
        if (!payload) {
            setCodeError('الكود مش مقروء. اتأكد إنك ناسخه كامل، ومفيش حرف ناقص.');
            return;
        }
        applyPayload(payload);
    }

    // A link carries the code in the fragment: the person lands on their own
    // type step with nothing to paste. A broken or old fragment says so plainly.
    useEffect(() => {
        const raw = window.location.hash.replace(/^#/, '');
        if (!raw) return;
        let code = '';
        if (raw.startsWith('c=') || raw.startsWith('code=')) {
            code = raw.slice(raw.indexOf('=') + 1);
        } else if (raw.includes('=')) {
            const params = new URLSearchParams(raw);
            code = params.get('c') || params.get('code') || '';
        }
        if (!code) return;
        try {
            code = decodeURIComponent(code);
        } catch {
            // keep the raw value; decodePayload will reject it if it is wrong
        }
        const payload = decodePayload(code);
        if (!payload) {
            setCodeError('اللينك اللي جاي ده مش مظبوط، أو من نسخة قديمة من التطبيق. الصق الكود بنفسك وهنكمل.');
            setStep('join');
            return;
        }
        if (applyPayload(payload)) {
            // The code is in the app now; drop it from the URL so a reload shows
            // what the person has, not the invite again. The path stays as it is.
            try {
                window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
            } catch {
                // Some frames refuse history changes; the app still works.
            }
        }
    }, []);

    function pickAnswer(option: number) {
        const question = quiz[quizIndex];
        if (!question) return;
        const next = { ...answers, [question.id]: option };
        setAnswers(next);
        if (quizIndex < quiz.length - 1) {
            setQuizIndex(quizIndex + 1);
        } else if (role === 'b') {
            setStep('result');
        } else {
            setStep('share');
        }
    }

    function previousQuestion() {
        if (quizIndex === 0) {
            setStep('details');
            return;
        }
        setQuizIndex(quizIndex - 1);
    }

    const question = quiz[Math.min(quizIndex, Math.max(quiz.length - 1, 0))];
    const partnerLabel = partner ? PARTNER_WORD[partner.p.type][partner.p.g] : 'الطرف التاني';

    return (
        <FileCard lang="ar" dir="rtl">
            {step === 'welcome' ? (
                <LivingPanel className="ar-hero">
                    <div className="ar-hero-main">
                        <Wordmark className="ar-hero-mark" accent={GOLD_ON_DARK} />
                        <div className="ar-hero-copy">
                            <span className="ar-hero-rule" aria-hidden="true" />
                            <p className="ar-hero-line">اللي بينكم أكبر من تاريخين.</p>
                            <p className="ar-hero-sub">أسئلة قليلة، وقراءة في اللي بينكم.</p>
                        </div>
                        <PressButton className="ar-btn ar-btn-primary ar-btn-glow" onClick={startMine}>
                            يلا نبدأ
                        </PressButton>
                        <PressButton className="ar-hero-link" onClick={openJoin}>
                            عندي كود من الطرف التاني
                        </PressButton>
                        {saved.length ? (
                            <PressButton className="ar-hero-link" onClick={() => setStep('saved')}>
                                قراءاتي ({saved.length})
                            </PressButton>
                        ) : null}
                    </div>
                    <p className="ar-hero-note">
                        القراءة دي من إجاباتكم انتوا، مش تشخيص ومش بديل عن متخصص.
                        <br />
                        ولو اللي بينكم أكبر من كده، متخصص هيساعد أكتر.
                    </p>
                </LivingPanel>
            ) : null}

            {step === 'type' ? (
                <>
                    <StepBand
                        step={1}
                        kicker={role === 'b' ? 'دورك انت' : 'الخطوة الأولى'}
                        title="انتو إيه بالنسبة لبعض؟"
                        sub="كل واحد بيختار من ناحيته، ومحدش بيشوف اختيار التاني غير في القراءة."
                    />
                    <div className="ar-sheet">
                        <div className="ar-stack">
                            <div className="ar-types" role="radiogroup" aria-label="نوع العلاقة">
                                {TYPES.map((type) => (
                                    <PressButton
                                        key={type.key}
                                        className="ar-type"
                                        data-on={myType === type.key}
                                        aria-pressed={myType === type.key}
                                        onClick={() => setMyType(type.key)}
                                    >
                                        <span className="ar-type-label">{type.label}</span>
                                        <span className="ar-type-sub">{type.sub}</span>
                                    </PressButton>
                                ))}
                            </div>
                            {error ? <p className="ar-error">{error}</p> : null}
                            <PressButton className="ar-btn ar-btn-primary ar-btn-glow" onClick={submitType}>
                                التالي
                            </PressButton>
                        </div>
                    </div>
                </>
            ) : null}

            {step === 'details' ? (
                <>
                    <StepBand
                        step={1}
                        kicker={role === 'b' ? 'دورك انت' : 'الخطوة الأولى'}
                        title="بياناتك"
                        sub="تاريخك ونوعك، وبعدها الأسئلة لوحدك."
                    />
                    <div className="ar-sheet">
                        <div className="ar-stack">
                            <PersonCard
                                label="أنت"
                                tone={role === 'b' ? 'b' : 'a'}
                                name={name}
                                date={date}
                                gender={gender}
                                onName={setName}
                                onDate={setDate}
                                onGender={setGender}
                            />
                            {role === 'b' && partner ? (
                                <p className="ar-partner-note">
                                    اللي جالك الكود: {partnerLabel}. بياناته وإجاباته جوه الكود اللي وصلك، وكل حاجة بتتحسب على الجهاز ده. أي حد معاه نفس الكود يقدر يقرا الإجابات.
                                </p>
                            ) : null}
                            {error ? <p className="ar-error">{error}</p> : null}
                            <PressButton className="ar-btn ar-btn-primary ar-btn-glow" onClick={submitDetails}>
                                التالي
                            </PressButton>
                        </div>
                    </div>
                </>
            ) : null}

            {step === 'quiz' && question ? (
                <>
                    <StepBand step={2} kicker="الخطوة الثانية" title="الأسئلة" sub="لوحدك، من غير ما حد يشوف." />
                    <div className="ar-sheet">
                        <div className="ar-stack">
                            <div className="ar-quiz-top">
                                <p className="ar-quiz-who">أنت</p>
                                <p className="ar-quiz-count">
                                    سؤال {quizIndex + 1} من {quiz.length}
                                </p>
                            </div>
                            <div className="ar-flow" aria-hidden="true">
                                <span style={{ transform: `scaleX(${(answeredCount + 1) / quiz.length})` }} />
                            </div>
                            <div className="ar-qcard" key={question.id}>
                                <h3 className="ar-quiz-q">{question.text}</h3>
                                <div className="ar-options">
                                    {question.options.map((option, index) => (
                                        <PressButton
                                            key={option}
                                            className="ar-option"
                                            data-selected={answers[question.id] === index}
                                            onClick={() => pickAnswer(index)}
                                        >
                                            <span className="ar-option-dot" aria-hidden="true" />
                                            <span>{option}</span>
                                        </PressButton>
                                    ))}
                                </div>
                            </div>
                            <div className="ar-quiz-actions">
                                <PressButton className="ar-btn ar-btn-ghost" onClick={previousQuestion}>
                                    رجوع
                                </PressButton>
                            </div>
                        </div>
                    </div>
                </>
            ) : null}

            {step === 'share' ? (
                <>
                    <StepBand
                        step={3}
                        kicker="الخطوة التالتة"
                        title="ابعت الكود للطرف التاني"
                        sub="إجاباتك جوه الكود، ومحدش يشوفها غير اللي تبعتهوله."
                    />
                    <div className="ar-sheet">
                        <div className="ar-stack">
                            <CodePanel
                                title="كودك أو لينكك"
                                code={myCode}
                                link
                                note="الطرف التاني يفتح نفس اللينك، يدوس «عندي كود من الطرف التاني»، ويلصق الكود هنا."
                            />
                            <div className="ar-warn">
                                <strong>خد بالك:</strong> اللي معاه الكود ده يقدر يقرأ إجاباتك. ابعته للطرف التاني وبس، ومتبعتوش لأي حد تاني.
                            </div>
                            <p className="ar-share-how">
                                بعد ما يجاوب، القراءة بتظهر على جهاز اللي جاوب، ويقدر يبعتهالك بكود تاني تفتحه من هنا.
                            </p>
                            <PressButton
                                className="ar-btn ar-btn-ghost"
                                onClick={() => {
                                    setQuizIndex(Math.max(quiz.length - 1, 0));
                                    setStep('quiz');
                                }}
                            >
                                رجوع للسؤال الأخير
                            </PressButton>
                            <PressButton className="ar-btn ar-btn-ghost" onClick={openJoin}>
                                عندي كود قراءة من الطرف التاني
                            </PressButton>
                        </div>
                    </div>
                </>
            ) : null}

            {step === 'saved' ? (
                <>
                    <StepBand
                        step={0}
                        kicker="على الجهاز ده"
                        title="قراءاتي"
                        sub="كل قراءة خلصتوها بتتحفظ هنا لوحدها، ومحدش بيشوفها غيركم."
                    />
                    <div className="ar-sheet">
                        <div className="ar-stack">
                            {saved.length ? (
                                <ul className="ar-saved">
                                    {saved.map((item) => (
                                        <li className="ar-saved-item" key={item.id}>
                                            <button className="ar-saved-open" onClick={() => openSaved(item)}>
                                                <span className="ar-saved-who">{savedTitle(item)}</span>
                                                <span className="ar-saved-meta">
                                                    {TYPES.find((type) => type.key === item.type1)?.label ?? ''} · {formatDate(item.p1)}
                                                </span>
                                                <span className="ar-saved-count">
                                                    {item.agreed} من {item.answered} حاجات بتتفقوا فيها
                                                </span>
                                            </button>
                                            <PressButton
                                                className="ar-saved-del"
                                                aria-label={`امسح قراءة ${savedTitle(item)}`}
                                                onClick={() => removeSaved(item.id)}
                                            >
                                                امسح
                                            </PressButton>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="ar-saved-empty">
                                    لسه مفيش قراءات محفوظة على الجهاز ده. أول ما تخلصوا قراءة، هتلاقوها هنا.
                                </p>
                            )}

                            <p className="ar-saved-note">
                                القراءات دي متسجلة على الجهاز ده بس، ومش بتتبعت لأي مكان. لو مسحت بيانات المتصفح أو غيّرت الموبايل، بتتمسح معاهم — والكود هو اللي يحفظ نسخة في مكان تاني.
                            </p>
                            {storageWorks() ? null : (
                                <p className="ar-saved-note">
                                    الصفحة دي قافلة التخزين، فالقراءات هتفضل ظاهرة لحد ما تقفلها. لو فتحت لينك الملف في تاب لوحده، بتتحفظ على الجهاز.
                                </p>
                            )}

                            {saved.length ? (
                                confirmClear ? (
                                    <div className="ar-saved-confirm">
                                        <p>هتمسح كل القراءات من الجهاز ده، ومش هينفع ترجعهم.</p>
                                        <PressButton className="ar-btn ar-btn-ghost" onClick={wipeSaved}>
                                            أيوه، امسح الكل
                                        </PressButton>
                                        <PressButton className="ar-btn ar-btn-ghost" onClick={() => setConfirmClear(false)}>
                                            لأ، سيبهم
                                        </PressButton>
                                    </div>
                                ) : (
                                    <PressButton className="ar-btn ar-btn-ghost" onClick={() => setConfirmClear(true)}>
                                        امسح كل القراءات
                                    </PressButton>
                                )
                            ) : null}

                            <PressButton className="ar-btn ar-btn-soft" onClick={reset}>
                                رجوع للبداية
                            </PressButton>
                        </div>
                    </div>
                </>
            ) : null}

            {step === 'join' ? (
                <>
                    <StepBand step={1} kicker="عندك كود؟" title="الصق الكود" sub="كل حاجة بتتحسب على الجهاز ده، ومفيش حاجة بتتبعت لأي مكان." />
                    <div className="ar-sheet">
                        <div className="ar-stack">
                            <label className="ar-field">
                                <span className="ar-field-label">الكود</span>
                                <input
                                    className="ar-input ar-input-code"
                                    dir="ltr"
                                    inputMode="text"
                                    autoComplete="off"
                                    spellCheck={false}
                                    value={codeInput}
                                    onChange={(event) => setCodeInput(event.target.value)}
                                    placeholder="XXXX-XXXX-XXXX"
                                />
                            </label>
                            {codeError ? <p className="ar-error">{codeError}</p> : null}
                            <PressButton className="ar-btn ar-btn-primary ar-btn-glow" onClick={submitCode}>
                                افتح الكود
                            </PressButton>
                        </div>
                    </div>
                </>
            ) : null}

            {step === 'result' && reading ? (
                <div className="ar-page">
                    <LivingPanel className="ar-read-hero">
                        <div className="ar-burst" aria-hidden="true">
                            <span className="ar-burst-core" />
                            <span className="ar-burst-ring" />
                        </div>
                        {reading.mismatch ? (
                            <div className="ar-mismatch">
                                <p className="ar-mismatch-kicker">حاجة مهمة الأول</p>
                                <p className="ar-mismatch-line">{reading.mismatch}</p>
                            </div>
                        ) : null}
                        <p className="ar-read-kicker">قراءة علاقتكم</p>
                        {reading.answered ? (
                            <div className="ar-count">
                                <p className="ar-count-num">
                                    <strong>{reading.agreed}</strong> من {reading.answered}
                                </p>
                                <p className="ar-count-label">حاجات بتتفقوا فيها</p>
                                <div className="ar-bars" aria-hidden="true">
                                    {reading.areas.map((area) => (
                                        <span key={area.label} data-state={area.state} />
                                    ))}
                                </div>
                            </div>
                        ) : null}
                        {reading.countNote ? <p className="ar-count-note">{reading.countNote}</p> : null}
                        <h2 className="ar-headline">{reading.headline}</h2>
                        <p className="ar-subline">{reading.subline}</p>
                        <div className="ar-read-people">
                            {reading.people.map((person) => (
                                <div className="ar-read-person" key={person.label}>
                                    <span className="ar-read-name">{person.label}</span>
                                    <span className="ar-read-date">{person.date}</span>
                                </div>
                            ))}
                        </div>
                    </LivingPanel>

                    <div className="ar-report-actions">
                        <PressButton
                            className="ar-btn ar-btn-primary ar-btn-glow"
                            onClick={makeShot}
                            disabled={shotBusy}
                        >
                            {shotBusy ? 'بنجهّز الصورة…' : 'احفظ القراءة كصورة'}
                        </PressButton>
                        <PressButton className="ar-btn ar-btn-soft" onClick={() => setShowPrintHelp(!showPrintHelp)}>
                            {showPrintHelp ? 'اقفل الكلام عن الطباعة' : 'حفظ PDF'}
                        </PressButton>
                        {showPrintHelp ? (
                            <div className="ar-print-help">
                                <p className="ar-print-help-title">الطباعة متقفولة جوه صفحة الملف</p>
                                <p>
                                    المتصفح بيمنع نافذة الطباعة جوه الصفحة دي بالذات، وده مش عيب في التطبيق. المستند نفسه جاهز ومظبوط على A4.
                                </p>
                                <p>
                                    <strong>الخطوة اللي بتشتغل:</strong> افتح لينك الملف في تاب لوحده في المتصفح، وبعدها اضغط «حفظ PDF» هناك — هتفتح نافذة الطباعة وتقدر تحفظ الملف أو تطبعه.
                                </p>
                                <p>
                                    ولو مستعجل، «احفظ القراءة كصورة» بتطلع صورة كاملة بنفس المحتوى.
                                </p>
                                <PressButton className="ar-btn ar-btn-ghost" onClick={openPrint}>
                                    جرّب الطباعة هنا على أي حال
                                </PressButton>
                            </div>
                        ) : null}
                        <PressButton className="ar-btn ar-btn-soft" onClick={() => setShowResultCode(!showResultCode)}>
                            {showResultCode
                                ? 'اقفل الكود'
                                : role === 'b'
                                  ? 'ابعت القراءة دي لصاحب الكود'
                                  : 'ابعت القراءة دي للطرف التاني'}
                        </PressButton>
                        {shotError ? <p className="ar-error">{shotError}</p> : null}
                        {showResultCode ? (
                            <CodePanel
                                title="كود القراءة أو لينكها"
                                code={resultCode}
                                link
                                note="اللي معاه الكود ده يشوف إجاباتكم انتوا الاتنين والقراءة كاملة زي ما هي عندك. ابعته للطرف التاني وبس."
                            />
                        ) : null}
                        {shot ? (
                            <div className="ar-shot-inline" ref={shotRef}>
                                <p className="ar-shot-title">القراءة كصورة</p>
                                <div className="ar-shot-frame">
                                    <img className="ar-shot-img" src={shot.url} alt="قراءة علاقتكم كصورة جاهزة" />
                                </div>
                                <p className="ar-shot-note">
                                    امسك الصورة بإيدك واحفظها في الصور، وبعدها ابعتها زي أي صورة.
                                </p>

                                <PressButton className="ar-btn ar-btn-ghost" onClick={closeShot}>
                                    اقفل الصورة
                                </PressButton>
                            </div>
                        ) : null}
                    </div>

                    {reading.areas.length ? (
                        <Group label="فين بتتفقوا وفين بتختلفوا" heading="خريطة إجاباتكم">
                            <div className="ar-areas">
                                {reading.areas.map((area) => (
                                    <div className="ar-area" data-state={area.state} key={area.label}>
                                        <span className="ar-area-dot" aria-hidden="true" />
                                        <span className="ar-area-label">{area.label}</span>
                                        <span className="ar-area-state">{area.state === 'shared' ? 'قريبين' : 'مختلفين'}</span>
                                    </div>
                                ))}
                            </div>
                        </Group>
                    ) : null}

                    {reading.shared.length ? (
                        <Group label="اللي بينكم" heading="حاجات بتجمعكم">
                            <div className="ar-traits">
                                {reading.shared.map((trait) => (
                                    <article className="ar-trait" key={trait.label}>
                                        <p className="ar-trait-label">{trait.label}</p>
                                        <p className="ar-trait-line">{trait.line}</p>
                                    </article>
                                ))}
                            </div>
                        </Group>
                    ) : null}

                    {reading.diffs.length ? (
                        <Group label="اللي بيختلف" heading="حاجات محتاجة كلام">
                            <div className="ar-traits">
                                {reading.diffs.map((diff) => (
                                    <article className="ar-trait is-diff" key={diff.label}>
                                        <p className="ar-trait-label">{diff.label}</p>
                                        <p className="ar-trait-line">{diff.line}</p>
                                        <p className="ar-tip">
                                            <span className="ar-tip-label">اقتراح</span>
                                            {diff.tip}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </Group>
                    ) : null}

                    {reading.prescription.length ? (
                        <Group label="الروشتة" heading={reading.prescriptionTitle}>
                            <p className="ar-rx-intro">
                                دي مش نصايح عامة، دي من إجاباتكم انتوا الاتنين: حاجة تحافظوا عليها، وحاجات تجربوها.
                            </p>
                            <ol className="ar-rx">
                                {reading.prescription.map((item, index) => (
                                    <li className="ar-rx-item" data-kind={item.kind} key={item.line}>
                                        <span className="ar-rx-num" aria-hidden="true">{index + 1}</span>
                                        <div className="ar-rx-body">
                                            <p className="ar-rx-label">{item.label}</p>
                                            <p className="ar-rx-line">{item.line}</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </Group>
                    ) : null}

                    <Group label="الرمز والتراث" heading="من التقويمات القديمة">
                        <p className="ar-sym-intro">
                            ده جزء رمزي من التقويمات القديمة، بنحكيه عشان هو جزء من الحكاية. مش قياس ولا درجة، ومش بيدخل في القراءة اللي فوق.
                        </p>
                        <div className="ar-sym-list">
                            {reading.symbolic.map((block) => (
                                <article className="ar-sym" key={block.title}>
                                    <p className="ar-sym-title">{block.title}</p>
                                    <p className="ar-sym-heading">{block.heading}</p>
                                    <p className="ar-sym-text">{block.text}</p>
                                </article>
                            ))}
                        </div>
                    </Group>

                    <div className="ar-result-actions">
                        <PressButton className="ar-btn ar-btn-ghost" onClick={() => setStep('saved')}>
                            كل قراءاتي
                        </PressButton>
                        <PressButton className="ar-btn ar-btn-ghost" onClick={reset}>
                            ابدأ من جديد
                        </PressButton>
                    </div>

                    <PrintDoc reading={reading} />
                </div>
            ) : null}

            <Closing>
                كل الحساب بيحصل في المتصفح من التواريخ والإجابات اللي كتبتوها، ومفيش حاجة بتتبعت لأي سيرفر. القراءة بتتسجل على الجهاز ده لوحده، ولو مسحت بيانات المتصفح أو غيّرت الموبايل بتتمسح معاهم، فالكود هو اللي يحفظ نسخة في مكان تاني.
            </Closing>
        </FileCard>
    );
}
