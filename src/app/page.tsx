import type { Metadata } from "next";
import { cookies } from "next/headers";
import HomePage from "@/components/home/HomePage";
import { getOfferPages } from "@/app/lib/getOfferPages";
import enHome from "@/locales/en/home.json";
import plHome from "@/locales/pl/home.json";
import enFaq from "@/locales/en/faq.json";
import plFaq from "@/locales/pl/faq.json";
import enContact from "@/locales/en/contact.json";
import plContact from "@/locales/pl/contact.json";

const TEXT = {
    en: { home: enHome, faq: enFaq, contact: enContact },
    pl: { home: plHome, faq: plFaq, contact: plContact },
};

// Cost, timeline, CMS, what to prepare, not happy with the result.
const FAQ_ON_HOME = [2, 0, 5, 8, 10];

async function getText() {
    const locale = (await cookies()).get("NEXT_LOCALE")?.value === "pl" ? "pl" : "en";
    return { locale, ...TEXT[locale] };
}

export async function generateMetadata(): Promise<Metadata> {
    const { title, description } = (await getText()).home.meta;
    return { title, description };
}

export default async function Page() {
    const { locale, home, faq, contact } = await getText();
    const offers = await getOfferPages(locale);
    return <HomePage text={home} offers={offers} faq={FAQ_ON_HOME.map((i) => faq.items[i])} form={contact} />;
}
