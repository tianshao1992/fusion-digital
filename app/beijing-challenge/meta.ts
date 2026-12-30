import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { LOCALE_COOKIE_NAME, resolveLocale } from '@/app/i18n/config';

type Copy = [title: string, description: string];

export async function guideMetadata(path: string, zh: Copy, en: Copy): Promise<Metadata> {
  const english = resolveLocale((await cookies()).get(LOCALE_COOKIE_NAME)?.value) === 'en';
  const [title, description] = english ? en : zh;
  return { title, description, alternates: { canonical: path } };
}
