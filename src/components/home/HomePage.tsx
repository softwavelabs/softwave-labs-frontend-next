"use client";

import Link from "next/link";
import "@/components/theme/layout.css";
import Header from "@/components/theme/Header";
import Footer from "@/components/theme/Footer";
import { getColorsByIndex } from "@/components/theme/Colors";
import ContactForm, { ContactFormText } from "@/components/ContactForm";
import { useThemeStore } from "@/store/themeStore";
import conceptData from "@/data/conceptData.json";
import type homeText from "@/locales/en/home.json";
import type { OfferPage } from "@/app/lib/getOfferPages";
import LiquidHero from "./LiquidHero";
import SpiralCanvas from "./SpiralCanvas";
import styles from "./home.module.css";

interface HomePageProps {
    text: typeof homeText;
    offers: OfferPage[];
    faq: { q: string; a: string }[];
    form: ContactFormText;
}

export default function HomePage({ text, offers, faq, form }: HomePageProps) {
    const theme = getColorsByIndex(useThemeStore((s) => s.activeIndex));
    // Each Strapi page is a slide; the fixed tagline only stands in when Strapi is down.
    const slides: OfferPage[] = offers.length
        ? offers
        : [{ id: 0, title: text.hero.title, subtitle: text.hero.lead, description: "" }];
    const pad = (n: number) => String(n).padStart(2, "0");

    return (
        <div
            className={styles.page}
            style={{ "--bg": theme.background, "--fg": theme.text } as React.CSSProperties}
        >
            <LiquidHero count={slides.length} swipeLabel={text.hero.swipe}>
                {(i, layer) => (
                    <div
                        className={styles.heroInner}
                        style={{ "--bg": layer.background, "--fg": layer.text } as React.CSSProperties}
                    >
                        <Header theme={layer} />
                        <div className={styles.heroBody}>
                            <div>
                                {slides.length > 1 && (
                                    <p className={styles.counter}>
                                        {pad(i + 1)} / {pad(slides.length)}
                                    </p>
                                )}
                                <h1>{slides[i].title}</h1>
                                <p className={styles.slideLead}>{slides[i].subtitle}</p>
                                {slides[i].description && <p>{slides[i].description}</p>}
                                <div className={styles.actions}>
                                    <a href="#contact" className={styles.primary}>{text.hero.primary}</a>
                                    {offers.length > 0 && (
                                        <a href="#services" className={styles.secondary}>{text.hero.secondary}</a>
                                    )}
                                </div>
                            </div>
                            <SpiralCanvas
                                className={styles.spiral}
                                primary={layer.primary ?? layer.text}
                                secondary={layer.secondary ?? layer.text}
                            />
                        </div>
                    </div>
                )}
            </LiquidHero>

            <main>
                {offers.length > 0 && (
                    <section id="services" className={styles.section}>
                        <h2>{text.services.title}</h2>
                        <ul className={styles.services}>
                            {offers.map((item) => (
                                <li key={item.id}>
                                    <h3>{item.title}</h3>
                                    <div>
                                        <p className={styles.offerLead}>{item.subtitle}</p>
                                        <p>{item.description}</p>
                                    </div>
                                    <Link
                                        href={`/contact?subject=${encodeURIComponent(item.title)}`}
                                        aria-label={`${text.services.ask}: ${item.title}`}
                                    >
                                        {text.services.ask}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                <div className={styles.band}>
                    <section className={styles.section}>
                        <h2>{text.process.title}</h2>
                        <ol className={styles.steps}>
                            {text.process.steps.map((step, i) => (
                                <li key={step.title}>
                                    <span aria-hidden="true">{i + 1}</span>
                                    <h3>{step.title}</h3>
                                    <p>{step.text}</p>
                                </li>
                            ))}
                        </ol>
                    </section>
                </div>

                <section className={`${styles.section} ${styles.split}`}>
                    <div>
                        <h2>{text.faq.title}</h2>
                        <Link href="/faq" className={styles.secondary}>{text.faq.all}</Link>
                    </div>
                    <div className={styles.faq}>
                        {faq.map((item) => (
                            <details key={item.q}>
                                <summary>{item.q}</summary>
                                <p>{item.a}</p>
                            </details>
                        ))}
                    </div>
                </section>

                <section id="contact" className={`${styles.section} ${styles.split} ${styles.contact}`}>
                    <div>
                        <h2>{text.contact.title}</h2>
                        <p>{text.contact.text}</p>
                    </div>
                    <ContactForm text={form} />
                </section>
            </main>

            <Footer data={conceptData} theme={theme} />
        </div>
    );
}
