import Link from "next/link";

const messages = [
  { lang: "en", title: "Page not found", desc: "The page you're looking for doesn't exist or has been moved.", home: "Go home", href: "/en" },
  { lang: "fr", title: "Page introuvable", desc: "La page que vous recherchez n'existe pas ou a été déplacée.", home: "Accueil", href: "/fr" },
  { lang: "ar", title: "الصفحة غير موجودة", desc: "الصفحة التي تبحث عنها غير موجودة أو تم نقلها.", home: "العودة إلى الرئيسية", href: "/ar" },
] as const;

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="text-8xl font-bold text-muted-foreground/30">404</h1>
      <div className="mt-8 grid gap-6 sm:grid-cols-3 max-w-4xl">
        {messages.map((m) => (
          <div key={m.lang} lang={m.lang} className="rounded-lg border border-border p-6">
            <h2 className="text-2xl font-semibold">{m.title}</h2>
            <p className="text-muted-foreground mt-2 text-sm">{m.desc}</p>
            <Link href={m.href} className="mt-4 inline-block text-sm font-medium text-primary hover:underline">
              {m.home}
            </Link>
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
        <Link href="/en" className="underline underline-offset-4">English</Link>
        <Link href="/fr" className="underline underline-offset-4">Français</Link>
        <Link href="/ar" className="underline underline-offset-4">العربية</Link>
      </div>
    </div>
  );
}
