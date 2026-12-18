// Builds the reading of a relationship from the two answer sets.
// No percentage, no total, no hidden score: shared answers become what they
// have in common, different answers become what needs talking about, and the
// birth-date material is kept apart as symbolism.
//
// Each person says what the relationship is from their own side. The questions
// shown are the ones both descriptions support, and when the two descriptions
// differ the result says so first.

import {
    ANIMALS,
    ANGLES,
    ELEMENT_AR,
    ELEMENT_PAIRS,
    FRAME,
    NUMBER_TRAITS,
    SIGNS,
    sharedQuestions,
    type RelType,
} from './data';
import {
    animalIndex,
    elementOf,
    formatDate,
    lifeNumber,
    signIndex,
    type Birth,
} from './score';

export interface Trait {
    label: string;
    line: string;
}

export interface Diff {
    label: string;
    line: string;
    tip: string;
}

export interface SymbolicBlock {
    title: string;
    heading: string;
    text: string;
}

export interface PersonFacts {
    label: string;
    date: string;
    sign: string;
    element: string;
    number: number;
    animal: string;
}

export interface PrescriptionItem {
    kind: 'keep' | 'fix';
    label: string;
    line: string;
}

export interface Area {
    label: string;
    state: 'shared' | 'diff';
}

export interface Reading {
    /** Shown first, only when the two sides describe the relationship differently. */
    mismatch?: string;
    /** How many of the areas they answered came out close, out of how many they answered. */
    agreed: number;
    answered: number;
    areas: Area[];
    countNote: string;
    prescription: PrescriptionItem[];
    prescriptionTitle: string;
    headline: string;
    subline: string;
    /** The strongest agreement, for the report card. */
    closest?: { label: string; line: string };
    /** The widest difference, for the report card. */
    hardest?: { label: string; line: string };
    shared: Trait[];
    diffs: Diff[];
    symbolic: SymbolicBlock[];
    people: PersonFacts[];
    hasAnswers: boolean;
}

export interface ReadingInput {
    type1: RelType;
    p1: Birth;
    label1: string;
    a1: Record<string, number>;
    type2: RelType;
    p2: Birth;
    label2: string;
    a2: Record<string, number>;
}

const TYPE_LABEL: Record<RelType, string> = {
    marriage: 'جواز',
    engagement: 'خطوبة أو ارتباط',
    friendship: 'صحبة',
    work: 'صحبة وشغل',
    unnamed: 'حاجة لسه من غير اسم',
    father: 'حكاية أب وولده',
    mother: 'حكاية أم وولدها',
};

const PRESCRIPTION_TITLE: Record<RelType, string> = {
    marriage: 'روشتة البيت',
    engagement: 'روشتة الارتباط',
    friendship: 'روشتة الصحبة',
    work: 'روشتة الشغل',
    unnamed: 'روشتة اللي بينكم',
    father: 'روشتة العلاقة',
    mother: 'روشتة العلاقة',
};

const ROMANTIC: RelType[] = ['marriage', 'engagement'];
const PLATONIC: RelType[] = ['friendship', 'work'];

/** Plain and kind, with nobody blamed and nobody guessed at. */
function mismatchLine(a: RelType, b: RelType): string {
    const both = (list: RelType[]) => list.includes(a) && list.includes(b);
    if (!both(ROMANTIC) && !both(PLATONIC) && (ROMANTIC.includes(a) || ROMANTIC.includes(b)) && (PLATONIC.includes(a) || PLATONIC.includes(b))) {
        return 'واحد فيكم شايف اللي بينكم صحبة، والتاني شايفه حاجة تانية ويمكن أكتر. مفيش حد غلطان هنا، وكل واحد حر في اللي حاسه. وده أهم حاجة على الشاشة دي، ويستاهل كلام بينكم.';
    }
    if (a === 'unnamed' || b === 'unnamed') {
        const other = a === 'unnamed' ? b : a;
        return `واحد فيكم لسه مش مسمّي اللي بينكم، والتاني شايفه ${TYPE_LABEL[other]}. مفيش حد غلطان هنا، ومفيش حد مطالب يسمّي حاجة قبل ما يحس إنه جاهز. وده أهم حاجة على الشاشة دي، ويستاهل كلام بينكم.`;
    }
    return `واحد فيكم شايف اللي بينكم ${TYPE_LABEL[a]}، والتاني شايفه ${TYPE_LABEL[b]}. مفيش حد غلطان هنا، وكل واحد حر في اللي حاسه. وده أهم حاجة على الشاشة دي، ويستاهل كلام بينكم.`;
}

function personFacts(label: string, b: Birth): PersonFacts {
    return {
        label,
        date: formatDate(b),
        sign: SIGNS[signIndex(b)].ar,
        element: ELEMENT_AR[elementOf(b)],
        number: lifeNumber(b),
        animal: ANIMALS[animalIndex(b)].ar,
    };
}

function trinity(n: number): number {
    if (n === 1 || n === 5 || n === 7) return 0;
    if (n === 2 || n === 4 || n === 8) return 1;
    return 2;
}

/** Where the traditions put a pair, in words only. */
function symbolicBlocks(p1: Birth, p2: Birth): SymbolicBlock[] {
    const s1 = SIGNS[signIndex(p1)];
    const s2 = SIGNS[signIndex(p2)];
    const raw = Math.abs(signIndex(p1) - signIndex(p2));
    const distance = Math.min(raw, 12 - raw);
    const angle = ANGLES[distance];

    const e1 = elementOf(p1);
    const e2 = elementOf(p2);
    const pair = ELEMENT_PAIRS[[e1, e2].sort().join('+')];

    const n1 = lifeNumber(p1);
    const n2 = lifeNumber(p2);
    const sameFamily = trinity(n1) === trinity(n2);
    const numbers = n1 === n2
        ? `رقم الميلاد عند الاتنين ${n1}. رقم ${n1} ${NUMBER_TRAITS[n1].trait}.`
        : `أرقام الميلاد عندكم ${n1} و${n2}. رقم ${n1} ${NUMBER_TRAITS[n1].trait}. ورقم ${n2} ${NUMBER_TRAITS[n2].trait}. ${sameFamily ? 'والرقمين من نفس المجموعة، فالتقويم بيشوفهم قريبين من بعض.' : 'والرقمين من مجموعتين مختلفتين، وده مش عيب، هو بس اختلاف في الطبع.'}`;

    const a1 = animalIndex(p1);
    const a2 = animalIndex(p2);
    const animal = ANIMALS[a1];
    const other = ANIMALS[a2];
    let chinese: string;
    if (a1 === a2) {
        chinese = `انتوا الاتنين مواليد ${animal.ar}. ${animal.ar} ${animal.trait}. وده مريح، بس ممكن محدش فيكم يكسر الروتين.`;
    } else {
        const mutual = animal.best.includes(a2) && other.best.includes(a1);
        const oneway = animal.best.includes(a2) || other.best.includes(a1);
        const clash = animal.clash === a2 || other.clash === a1;
        const line = mutual
            ? 'التقويم بيحط الاتنين في قايمة أحسن شريك للتاني، وده بيخلي بينهم تفاهم طبيعي وصداقة.'
            : clash
                ? 'التقويم التقليدي بيحط الحيوانين في خانة تعارض، وفي ناس بتقول ده بيصعّب الحكاية. والحقيقة إنها محتاجة كلام واضح وصبر أكتر، وبس.'
                : oneway
                    ? 'واحد منكم في قايمة أحسن شريك للتاني، والتاني بيحس بالاهتمام ده.'
                    : 'مفيش توافق ولا تعارض مباشر بين الحيوانين في التقويم، والحكاية ماشية على اللي بتعملوه انتوا.';
        chinese = `${animal.ar} ${animal.trait}. و${other.ar} ${other.trait}. ${line}`;
    }

    return [
        {
            title: 'البرج',
            heading: s1.key === s2.key ? s1.ar : `${s1.ar} و${s2.ar}`,
            text: angle.text,
        },
        {
            title: 'العنصر',
            heading: e1 === e2 ? ELEMENT_AR[e1] : `${ELEMENT_AR[e1]} و${ELEMENT_AR[e2]}`,
            text: pair.text,
        },
        {
            title: 'رقم الميلاد',
            heading: n1 === n2 ? `${n1}` : `${n1} و${n2}`,
            text: numbers,
        },
        {
            title: 'البرج الصيني',
            heading: a1 === a2 ? animal.ar : `${animal.ar} و${other.ar}`,
            text: chinese,
        },
    ];
}

export function computeReading(input: ReadingInput): Reading {
    const { p1, p2 } = input;
    const questions = sharedQuestions(input.type1, input.type2);
    const sameType = input.type1 === input.type2;

    const shared: { trait: Trait; weight: number; say: string; keep: string }[] = [];
    const diffs: { diff: Diff; gap: number; diffSay: string; fix: string }[] = [];
    const areas: Area[] = [];
    let answered = 0;

    for (const question of questions) {
        const x = input.a1[question.id];
        const y = input.a2[question.id];
        if (x === undefined || y === undefined || x === null || y === null) continue;
        answered += 1;
        const gap = Math.abs(x - y);
        areas.push({ label: question.theme, state: gap <= 1 ? 'shared' : 'diff' });
        if (gap === 0) {
            shared.push({ trait: { label: question.theme, line: question.same }, weight: 3, say: question.say, keep: question.keep });
        } else if (gap === 1) {
            shared.push({ trait: { label: question.theme, line: question.close }, weight: 2, say: question.say, keep: question.keep });
        } else {
            diffs.push({
                diff: { label: question.theme, line: question.diff, tip: question.tip },
                gap,
                diffSay: question.diffSay,
                fix: question.fix,
            });
        }
    }

    shared.sort((a, b) => b.weight - a.weight);
    diffs.sort((a, b) => b.gap - a.gap);

    const frame = sameType ? FRAME[input.type1] : 'اللي بينكم';

    let headline: string;
    let subline: string;

    if (answered === 0) {
        headline = questions.length
            ? 'لسه محدش جاوب، فمفيش حاجة نقولها عن طريقتكم.'
            : 'مفيش أسئلة مشتركة بين اللي انتوا شايفينه.';
        subline = questions.length
            ? `القراءة بتتبني من إجاباتكم انتوا الاتنين، مش من تاريخ الميلاد.`
            : 'اللي بينكم في الأول أهم من أي قراءة، وهو حاجة تستاهل كلام.';
    } else if (shared.length && diffs.length) {
        headline = `أقرب حاجة بينكم: ${shared[0].trait.label}. وأكتر حاجة محتاجة كلام: ${diffs[0].diff.label}.`;
        subline = `دي قراءة في ${frame}، من إجاباتكم انتوا الاتنين. مش قياس ومش حكم على حد، هي بس اللي إجاباتكم بتقوله.`;
    } else if (shared.length) {
        headline = `${shared[0].say}، ومفيش حاجة كبيرة بتفرق بينكم.`;
        subline = 'إجاباتكم ماشية مع بعض. والاتفاق مش معناه إنكم نسخة من بعض، بس هو بداية مريحة.';
    } else {
        headline = `${diffs[0].diffSay}، وده محتاج كلام منكم.`;
        subline = 'كل واحد فيكم شايف الحكاية من ناحية، والاتنين على حق.';
    }

    const prescription: PrescriptionItem[] = [];
    if (shared.length) prescription.push({ kind: 'keep', label: 'حافظوا على', line: shared[0].keep });
    if (diffs.length) prescription.push({ kind: 'fix', label: 'جرّبوا', line: diffs[0].fix });
    if (diffs.length > 1) {
        prescription.push({ kind: 'fix', label: 'جرّبوا', line: diffs[1].fix });
    } else if (shared.length > 1) {
        prescription.push({ kind: 'keep', label: 'حافظوا على', line: shared[1].keep });
    }

    const agreed = areas.filter((area) => area.state === 'shared').length;
    let countNote: string;
    if (answered === 0) {
        countNote = '';
    } else if (agreed === answered) {
        countNote = 'إجاباتكم قريبة من بعض في كل حاجة سألناها. ده وصف لإجاباتكم، مش حكم على علاقتكم.';
    } else if (agreed === 0) {
        countNote = 'إجاباتكم مختلفة في كل حاجة سألناها. ده مش عيب، ده بس وصف لإجاباتكم، ومش حكم على علاقتكم.';
    } else {
        countNote = `إجاباتكم قريبة في ${agreed} حاجات من ${answered}، ومختلفة في ${answered - agreed}. ده وصف لإجاباتكم، مش حكم على علاقتكم.`;
    }

    return {
        mismatch: sameType ? undefined : mismatchLine(input.type1, input.type2),
        agreed,
        answered,
        areas,
        countNote,
        prescription,
        prescriptionTitle: PRESCRIPTION_TITLE[input.type1 === input.type2 ? input.type1 : 'unnamed'],
        headline,
        subline,
        closest: shared.length ? { label: shared[0].trait.label, line: shared[0].say } : undefined,
        hardest: diffs.length ? { label: diffs[0].diff.label, line: diffs[0].diffSay } : undefined,
        shared: shared.slice(0, 3).map((item) => item.trait),
        diffs: diffs.slice(0, 3).map((item) => item.diff),
        symbolic: symbolicBlocks(p1, p2),
        people: [personFacts(input.label1, p1), personFacts(input.label2, p2)],
        hasAnswers: answered > 0,
    };
}
