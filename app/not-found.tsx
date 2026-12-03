import Link from 'next/link';
import '@/app/globals.css';

/** 404 hors langue (rare : le proxy préfixe presque tout). */
export default function GlobalNotFound() {
  return (
    <html lang="fr">
      <body style={{ padding: 40 }}>
        <h1>Page introuvable · Page not found</h1>
        <p>
          <Link href="/">Accueil</Link> · <Link href="/en">Home</Link>
        </p>
      </body>
    </html>
  );
}
