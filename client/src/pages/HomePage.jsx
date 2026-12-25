import { HomeHero } from '../components/home/HomeHero.jsx';
import { HomeNavbar } from '../components/home/HomeNavbar.jsx';
import { HomePricingAndCta } from '../components/home/HomePricingAndCta.jsx';
import { HomeSections } from '../components/home/HomeSections.jsx';

export function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface overflow-x-hidden">
      <HomeNavbar />
      <main id="hero" className="flex-1 pt-16">
        <HomeHero />
        <HomeSections />
        <HomePricingAndCta />
      </main>
    </div>
  );
}
