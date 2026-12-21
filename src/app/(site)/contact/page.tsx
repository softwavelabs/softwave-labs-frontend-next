"use client";

import React from "react";
import {useLocale} from "@/app/contexts/LocaleContext";
import {useDictionary} from "@/app/hooks/useDictionary";
import {useSearchParams} from "next/navigation";
import ContactForm from "@/components/ContactForm";

interface FormItem {
    label: string;
    placeholder: string;
}

interface ContactDictionary {
    email: FormItem;
    subject: FormItem;
    message: FormItem;
    title: string;
    subtitle: string;
    sendButton: string;
}


const ContactPage: React.FC = () => {
    const { locale } = useLocale();
    const { dictionary, loading } = useDictionary(locale, "contact");
    const searchParams = useSearchParams();
    const subjectFromQuery = searchParams.get("subject") || "";
    const email: FormItem =
        dictionary?.email && typeof dictionary.email === "object"
            ? dictionary.email
            : { label: "", placeholder: "" };

    const subject: FormItem =
        dictionary?.subject && typeof dictionary.subject === "object"
            ? dictionary.subject
            : { label: "", placeholder: "" };

    const message: FormItem =
        dictionary?.message && typeof dictionary.message === "object"
            ? dictionary.message
            : { label: "", placeholder: "" };


    const t = (key: keyof ContactDictionary, fallback: string) =>
        loading ? fallback : (dictionary?.[key] ?? fallback);
    return (
        <div
            className="w-full flex justify-center"
            style={{
                fontFamily: "DotGothic16 Regular",
                lineHeight: 1.6,
            }}
        >
            <section className="w-full max-w-5xl px-4 sm:px-6 lg:px-8 py-16">
                <div className="mx-auto max-w-xl">
                    {/* Header */}
                    <div className="mb-12 text-center">
                        <h1 className="text-3xl sm:text-4xl font-bold mb-4">
                            {t("title", "")}
                        </h1>
                        <p className="text-sm opacity-80">
                            {t("subtitle", "")}
                        </p>
                    </div>

                    <ContactForm
                        text={{ email, subject, message, sendButton: t("sendButton", "Send Message") as string }}
                        defaultSubject={subjectFromQuery}
                    />
                </div>
            </section>
        </div>
    );
};

export default ContactPage;
