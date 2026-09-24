import Image from "next/image";
import { redirect } from "next/navigation";
import { LangSwitch } from "@/admin/components/Sidebar";
import { getT } from "@/admin/i18n/server";
import { getSessionUser, hasAnyAdmin } from "@/lib/server/auth";
import { LoginForm } from "./LoginForm";

export async function generateMetadata() {
  return { title: (await getT())("Kirish") };
}

export default async function LoginPage() {
  if (await getSessionUser()) redirect("/admin");
  const t = await getT();
  const bootstrapped = await hasAnyAdmin();
  const envReady = !!process.env.ADMIN_EMAIL && !!process.env.ADMIN_PASSWORD;

  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-ink-950 p-12 text-white lg:flex">
        <div
          aria-hidden
          className="absolute inset-0"
          style={{ background: "radial-gradient(60% 60% at 50% 40%, rgba(243,240,234,0.10), transparent 70%)" }}
        />
        <p className="relative text-[11px] font-semibold uppercase tracking-[0.24em] text-white/50">uznbf.com</p>
        <div className="relative mx-auto">
          <Image src="/brand/uznbf-emblem.png" alt="UZNBF" width={320} height={320} priority className="rounded-full ring-1 ring-white/15" />
        </div>
        <p className="relative max-w-sm font-display text-4xl font-extrabold uppercase leading-[0.95]">
          {t("Oʻzbekiston tabiiy bodibilding federatsiyasi")}
        </p>
      </div>
      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <div className="mb-10 w-56">
            <LangSwitch tone="light" />
          </div>
          <Image src="/brand/uznbf-emblem.png" alt="" width={64} height={64} className="mb-8 rounded-full lg:hidden" />
          <h1 className="font-display text-4xl font-bold uppercase leading-none">{t("Boshqaruv paneli")}</h1>
          <p className="mt-3 text-[15px] text-stone-600">{t("Davom etish uchun hisobingizga kiring.")}</p>
          {!bootstrapped && !envReady && (
            <div className="mt-6 border border-[#f5b301]/50 bg-[#f5b301]/10 p-4 text-[13px] text-[#6b4600]">
              {t("Birinchi administrator hali yaratilmagan. Server sozlamalarida ADMIN_EMAIL va ADMIN_PASSWORD (kamida 8 belgi) oʻzgaruvchilarini kiriting, soʻng shu maʼlumotlar bilan kiring.")}
            </div>
          )}
          <div className="mt-8">
            <LoginForm />
          </div>
        </div>
      </div>
    </main>
  );
}
