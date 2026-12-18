import React from 'react';
import { Wordmark } from './brand/wordmark';
import type { Reading } from './logic/reading';

// The report as a document: what «حفظ PDF» prints. It is built for A4 on white
// paper, not for the screen, so it never looks like a page dump. It is hidden
// on screen and only appears in the print stylesheet.

export function PrintDoc(props: { reading: Reading }) {
    const r = props.reading;
    return (
        <article className="arp">
            <header className="arp-head">
                <Wordmark className="arp-mark" accent="#b8863b" />
                <p className="arp-kicker">قراءة في اللي بينكم</p>
            </header>

            {r.mismatch ? <p className="arp-mismatch">{r.mismatch}</p> : null}

            <section className="arp-count">
                <p className="arp-num">
                    <strong>{r.agreed}</strong> من {r.answered}
                </p>
                <p className="arp-num-label">حاجات بتتفقوا فيها</p>
                {r.countNote ? <p className="arp-note">{r.countNote}</p> : null}
            </section>

            {r.closest || r.hardest ? (
                <div className="arp-pair">
                    {r.closest ? (
                        <div className="arp-pair-box">
                            <p className="arp-eyebrow">أقرب حاجة بينكم</p>
                            <p className="arp-pair-name">{r.closest.label}</p>
                            <p className="arp-pair-line">{r.closest.line}</p>
                        </div>
                    ) : null}
                    {r.hardest ? (
                        <div className="arp-pair-box is-hard">
                            <p className="arp-eyebrow">أكتر حاجة محتاجة كلام</p>
                            <p className="arp-pair-name">{r.hardest.label}</p>
                            <p className="arp-pair-line">{r.hardest.line}</p>
                        </div>
                    ) : null}
                </div>
            ) : null}

            {r.areas.length ? (
                <section className="arp-sec">
                    <h2>خريطة إجاباتكم</h2>
                    <ul className="arp-map">
                        {r.areas.map((area) => (
                            <li key={area.label} data-state={area.state}>
                                <span className="arp-dot" aria-hidden="true" />
                                <span className="arp-map-label">{area.label}</span>
                                <em>{area.state === 'shared' ? 'قريبين' : 'مختلفين'}</em>
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}

            {r.shared.length ? (
                <section className="arp-sec">
                    <h2>حاجات بتجمعكم</h2>
                    <ul className="arp-list">
                        {r.shared.map((trait) => (
                            <li key={trait.label}>
                                <p className="arp-item-label">{trait.label}</p>
                                <p className="arp-item-line">{trait.line}</p>
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}

            {r.diffs.length ? (
                <section className="arp-sec">
                    <h2>حاجات محتاجة كلام</h2>
                    <ul className="arp-list">
                        {r.diffs.map((diff) => (
                            <li key={diff.label}>
                                <p className="arp-item-label">{diff.label}</p>
                                <p className="arp-item-line">{diff.line}</p>
                                <p className="arp-item-tip">
                                    <span>اقتراح</span>
                                    {diff.tip}
                                </p>
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}

            {r.prescription.length ? (
                <section className="arp-sec">
                    <h2>{r.prescriptionTitle}</h2>
                    <p className="arp-intro">
                        دي مش نصايح عامة، دي من إجاباتكم انتوا الاتنين: حاجة تحافظوا عليها، وحاجات تجربوها.
                    </p>
                    <ol className="arp-rx">
                        {r.prescription.map((item, index) => (
                            <li key={item.line}>
                                <span className="arp-rx-num" aria-hidden="true">{index + 1}</span>
                                <div>
                                    <p className="arp-rx-label">{item.label}</p>
                                    <p className="arp-rx-line">{item.line}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>
            ) : null}

            <section className="arp-sec arp-symbolic">
                <h2>من التقويمات القديمة</h2>
                <p className="arp-intro">
                    ده جزء رمزي من التقويمات القديمة، بنحكيه عشان هو جزء من الحكاية. مش قياس ولا درجة، ومش بيدخل في القراءة اللي فوق.
                </p>
                <div className="arp-sym">
                    {r.symbolic.map((block) => (
                        <div key={block.title}>
                            <p className="arp-sym-title">{block.title}</p>
                            <p className="arp-sym-heading">{block.heading}</p>
                            <p className="arp-sym-text">{block.text}</p>
                        </div>
                    ))}
                </div>
            </section>

            <footer className="arp-foot">
                <p>القراءة دي من إجاباتكم انتوا، مش تشخيص ومش بديل عن متخصص. ولو اللي بينكم أكبر من كده، متخصص هيساعد أكتر.</p>
                <p className="arp-foot-mark">أنا وإنت</p>
            </footer>
        </article>
    );
}
