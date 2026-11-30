import Header from "@/components/header";
import Footer from "@/components/footer";
import "./learn.css";

export default function LearnLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="bg-background text-foreground min-h-screen flex flex-col">
      <Header />
      <main className="container mx-auto max-w-7xl px-4 flex-1">{children}</main>
      <Footer />
    </div>
  );
}
