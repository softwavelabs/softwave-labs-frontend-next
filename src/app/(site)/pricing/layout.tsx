import { notFound } from "next/navigation";

// Pricing section is temporarily disabled. Set to true to bring it back
// (and restore the link in src/components/theme/Header.tsx).
const PRICING_ENABLED = false;

export default function PricingLayout({ children }: { children: React.ReactNode }) {
    if (!PRICING_ENABLED) notFound();
    return <>{children}</>;
}
