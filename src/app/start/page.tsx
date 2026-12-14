import type { Metadata } from "next";
import Header from "@/components/Header";
import BlendLogo from "@/components/BlendLogo";
import BlendNav from "@/components/BlendNav";
import Footer from "@/components/Footer";
import Proximate from "@/components/variable-proximity/Proximate";
import GoogleAdsLeadForm from "@/components/GoogleAdsLeadForm";

export const metadata: Metadata = {
  title: "Train with Omnia",
  description:
    "Training hard but stuck? Tell us where you're at. Omnia Fitness Collective, Denver.",
  // Google Ads landing page: reached from ads only, not search or site links.
  robots: { index: false, follow: false },
};

export default function GoogleAdsLandingPage() {
  return (
    <>
      <main className="min-h-screen bg-white">
        <BlendLogo />
        <BlendNav />
        <Header />
        <section className="mx-auto grid max-w-5xl gap-10 px-6 pb-24 pt-32 md:grid-cols-2 md:gap-14 md:pt-40">
          <div className="flex flex-col gap-6">
            <h1 className="font-mono text-3xl font-normal tracking-tight text-black md:text-4xl">
              <Proximate>training hard. still stuck?</Proximate>
            </h1>
            <p className="font-mono text-sm leading-relaxed text-black md:text-base">
              Not getting high numbers on your lifts? Aerobic capacity still
              limited? Come train with us and let us help you hit your goals.
              Whether strength, HYROX goals, etc - let us help shape you into
              the athlete you want to be.
            </p>
            <p className="font-mono text-sm leading-relaxed text-black md:text-base">
              Interested in membership options? Drop your info and one of our
              coaches will reach out within the next few hours.
            </p>
            <p className="font-mono text-sm leading-relaxed text-black/70 md:text-base">
              Denver. 901 S. Jason Street.
              <br />
              Show up. Be real. Get strong.
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/welcome-popup-training.png"
              alt="Omnia members training during class"
              className="hidden w-full rounded-xl border-2 border-black object-cover md:block"
            />
          </div>
          <div>
            <GoogleAdsLeadForm />
            {/* Phones: the photo sits under the form so the form stays near the top. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/welcome-popup-training.png"
              alt="Omnia members training during class"
              className="mt-8 block w-full rounded-xl border-2 border-black object-cover md:hidden"
            />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
