import { notFound } from 'next/navigation';

export const dynamicParams = true;

/** Toute URL inconnue sous une langue affiche la 404 localisée. */
export default function CatchAll() {
  notFound();
}
