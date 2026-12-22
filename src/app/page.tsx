import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight, Check, MapPin, Menu, Search } from 'lucide-react';
import HomeSearch from './home-search';
import Brand from '@/components/brand';
import PublicDiscovery from './public-discovery';
import { counties } from '@/lib/kenya';

export default function Home() {
  return <>
    <main id="top">
      <section className="editorial-hero">
        <Image className="editorial-hero-image" src="/jami1.jpeg" alt="A pharmacist helping a customer at a Kenyan pharmacy" fill priority sizes="100vw" />
        <div className="editorial-hero-shade" />
        <header className="editorial-header">
          <nav className="container editorial-nav" aria-label="Main navigation">
            <Brand width={230} />
            <div className="editorial-navlinks">
              <Link href="#top">Home</Link>
              <Link href="#availability">Find medicine</Link>
              <Link href="/facilities">Facilities</Link>
              <Link href="#how">How it works</Link>
              <Link href="#about">About</Link>
              <Link href="/login">Sign in</Link>
              <Link href="/register">Register</Link>
            </div>
            <details className="mobile-nav-menu"><summary aria-label="Open navigation menu"><Menu size={19}/><span>Menu</span></summary><div className="mobile-nav-panel"><Link href="#top">Home</Link><Link href="#availability">Find medicine</Link><Link href="/facilities">Healthcare facilities</Link><Link href="#how">How it works</Link><Link href="#about">About</Link><Link href="/login">Sign in</Link><Link href="/register">Register</Link><Link href="/facility/register">For healthcare providers</Link></div></details>
          </nav>
        </header>
        <div className="container editorial-hero-content">
          <div className="editorial-hero-copy">
            <h1>Find the medicine you need. <em>Without the unnecessary journeys.</em></h1>
            <p>Search for medicines and discover healthcare facilities across Kenya reporting availability before you travel.</p>
            <div className="editorial-hero-actions">
              <a className="editorial-button editorial-button-light" href="#availability">Find medicine <ArrowRight size={17} /></a>
              <Link className="editorial-button editorial-button-glass" href="/facilities">Explore facilities</Link>
            </div>
          </div>
          <div className="editorial-search-wrap" id="availability">
            <div className="editorial-search-heading"><strong>Search availability</strong></div>
            <HomeSearch />
            <p className="editorial-search-note"><Check size={14} />Reports can change. Call ahead to confirm.</p>
          </div>
        </div>
        <a className="hero-scroll" href="#about"><span>Discover DawaLink</span><ArrowDown size={15} /></a>
      </section>

      <section className="editorial-intro" id="about">
        <div className="container intro-layout">
          <div className="intro-heading"><h2>Make the next step <em>with more confidence.</em></h2></div>
          <p>DawaLink brings medicine availability and healthcare facility information into one simple place. Spend less time making uncertain trips and more time getting the care you need.</p>
        </div>
        <PublicDiscovery />
        <div className="container editorial-feature-grid">
          <article className="editorial-feature feature-stock"><h3>Know what has been reported.</h3><p>Search by medicine name, brand or active ingredient. See reported stock and when it was last updated.</p><Link href="/search">Explore medicine search <ArrowRight size={16} /></Link><div className="feature-art feature-art-stock" aria-hidden="true"><span className="art-tablet"/><span className="art-capsule"/><span className="art-capsule art-capsule-small"/></div></article>
          <article className="editorial-feature feature-nearby"><h3>Find a facility in your area.</h3><p>Browse participating healthcare facilities by county, town and subcounty, then contact them directly.</p><Link href="/facilities">Explore facilities <ArrowRight size={16} /></Link><div className="feature-art feature-art-map" aria-hidden="true"><span className="map-ring map-ring-one"/><span className="map-ring map-ring-two"/><span className="map-pin-dot"/></div></article>
        </div>
      </section>

      <section className="editorial-process" id="how">
        <div className="container">
          <div className="process-heading"><div><h2>A more considered <em>referral journey.</em></h2></div><p>Use current information to decide where to go. A quick call helps confirm details with the facility.</p></div>
          <div className="process-steps">
            <article><span className="process-index">01</span><h3>Search your medicine</h3><p>Enter the name, brand or ingredient you’re looking for.</p></article>
            <article><span className="process-index">02</span><h3>Find reporting facilities</h3><p>Explore facilities by county or search near your location.</p></article>
            <article><span className="process-index">03</span><h3>Review the latest update</h3><p>Check the medicine details, report time and facility information.</p></article>
            <article><span className="process-index">04</span><h3>Contact or navigate</h3><p>Call the provider to confirm or open directions before leaving.</p></article>
          </div>
        </div>
      </section>

      <section className="editorial-counties">
        <div className="container county-layout"><div className="county-intro"><h2>Start with <em>your county.</em></h2><p>Explore participating healthcare facilities by location. Reports depend on participating providers and may change.</p><Link href="/facilities" className="county-all-link">View all facilities <ArrowRight size={16} /></Link></div><div className="county-links">{counties.map((county, index) => <Link key={county} href={`/facilities?county=${encodeURIComponent(county)}`}><span>0{index + 1}</span>{county}<ArrowRight size={15} /></Link>)}</div></div>
      </section>

      <section className="provider-invite">
        <div className="container provider-panel"><div><h2>Help people make a more informed journey.</h2><p>Register your facility to share medicine availability with people looking for care in your area.</p></div><Link href="/facility/register" className="editorial-button editorial-button-dark">Register your facility <ArrowRight size={17} /></Link></div>
      </section>
    </main>
    <footer className="editorial-footer"><div className="container footer-layout"><div><Brand width={210} /><p>Connecting patients to healthcare facilities across Kenya.</p></div><div className="footer-links"><Link href="#about">About DawaLink</Link><Link href="/search">Find medicine</Link><Link href="/facilities">Facilities</Link><Link href="/login">Sign in</Link><Link href="/register">Register</Link><Link href="/facility/register">Provider registration</Link></div><span className="footer-note">Stock may change. Contact the facility to confirm.</span></div></footer>
  </>;
}
