export interface OfferPage {
    id: number;
    title: string;
    subtitle: string;
    description: string;
}

interface StrapiPage {
    id: number;
    title?: string;
    subtitle?: string;
    description?: string;
    order?: number;
}

/** Offers edited in Strapi under "pages". Empty when Strapi is unreachable, so the section hides. */
export async function getOfferPages(locale: string): Promise<OfferPage[]> {
    const { API_URL, API_TOKEN } = process.env;
    if (!API_URL || !API_TOKEN) return [];

    try {
        const res = await fetch(`${API_URL}/api/pages?locale=${encodeURIComponent(locale)}`, {
            headers: { Authorization: `Bearer ${API_TOKEN}` },
            // The backend can be slow to wake up; don't hold the page for long.
            signal: AbortSignal.timeout(5000),
            next: { revalidate: 300 },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const { data } = (await res.json()) as { data?: StrapiPage[] };

        return (data ?? [])
            .filter((p) => p.title)
            .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
            .map((p) => ({ id: p.id, title: p.title!, subtitle: p.subtitle ?? "", description: p.description ?? "" }));
    } catch (err) {
        console.error("[getOfferPages]", err instanceof Error ? err.message : err);
        return [];
    }
}
