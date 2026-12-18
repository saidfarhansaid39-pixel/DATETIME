import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";

export default async function LocaleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
