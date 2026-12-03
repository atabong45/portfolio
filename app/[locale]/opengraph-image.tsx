import { profile, whiteLight } from '@/content';
import { LOCALES, type Locale } from '@/content/schema';
import { OG_SIZE, ogImage } from '@/lib/og';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Stéphane Atabong';

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: Locale };
  return ogImage({
    kicker: profile.name,
    title: profile.hook[locale],
    subtitle: profile.title[locale],
    active: null,
    footer: whiteLight.label[locale],
  });
}
