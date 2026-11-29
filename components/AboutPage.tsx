import Link from 'next/link';
import {ArrowRight, BriefcaseMedical, HeartHandshake, MapPin, PawPrint, Scissors, ShieldCheck, UtensilsCrossed} from 'lucide-react';
import SitePage from './SitePage';

const services = [
  {icon: PawPrint, title: 'Pets and breeds', text: 'Explore the pet collection and learn what different species and breeds need at home.', href: '/pets', label: 'Browse pets'},
  {icon: UtensilsCrossed, title: 'Food and essentials', text: 'Find meals, treats and everyday supplies for your pet.', href: '/food', label: 'Explore pet food'},
  {icon: Scissors, title: 'Grooming', text: 'Browse grooming services and check what each session includes.', href: '/grooming', label: 'Explore grooming'},
  {icon: BriefcaseMedical, title: 'Veterinary care', text: 'Explore veterinary care options and review provider details before booking.', href: '/vet', label: 'Find veterinary care'},
];

const values = [
  {icon: ShieldCheck, title: 'Know who you’re choosing', text: 'Review seller and provider details before you buy or book.'},
  {icon: MapPin, title: 'Find care close to home', text: 'Discover neighbourhood pet shops, groomers and clinics alongside everyday essentials.'},
  {icon: HeartHandshake, title: 'Put your pet’s needs first', text: 'Compare options and confirm availability, suitability and care needs with the seller or provider.'},
];

export default function AboutPage() {
  return <SitePage>
    <main className="delivery-home about-page" id="about">
      <section className="about-hero" aria-labelledby="about-title">
        <div className="about-hero-copy">
          <span className="about-eyebrow">About PetMeta</span>
          <h1 id="about-title">Everyday care for <span>the pets you love.</span></h1>
          <p className="about-lead">PetMeta brings pet profiles, everyday essentials and local care services together so you can find what your pet needs.</p>
          <div className="about-actions">
            <Link className="about-btn" href="/pets">Explore pets <ArrowRight aria-hidden="true" size={18}/></Link>
            <a className="about-link" href="#about-story">Read our story</a>
          </div>
        </div>
        <div className="about-hero-visual">
          <img src="/home/hero-pets.webp" width={842} height={677} alt="A golden retriever and tabby kitten resting their paws on a ledge" fetchPriority="high"/>
        </div>
      </section>

      <section className="about-story" id="about-story" aria-labelledby="about-story-title">
        <div>
          <span className="about-eyebrow">Our story</span>
          <h2 id="about-story-title">Pet care takes plenty of juggling.</h2>
        </div>
        <div className="about-story-text">
          <p>Finding food that suits your pet, replacing a worn-out lead or choosing a groomer can mean searching several places. PetMeta brings those everyday decisions into one place.</p>
          <p>That same idea guides the pet collection. You can learn about different pets, then decide what fits your household and the care you can provide.</p>
        </div>
      </section>

      <section className="about-section" aria-labelledby="about-what">
        <h2 id="about-what">What you can do on PetMeta</h2>
        <div className="about-services">
          {services.map(({icon: Icon, title, text, href, label}) =>
            <article className="about-service" key={title}>
              <span className="about-icon"><Icon aria-hidden="true" size={24}/></span>
              <h3>{title}</h3>
              <p>{text}</p>
              <Link href={href}>{label} <ArrowRight aria-hidden="true" size={16}/></Link>
            </article>
          )}
        </div>
      </section>

      <section className="about-section" aria-labelledby="about-values">
        <h2 id="about-values">What matters to us</h2>
        <ul className="about-values">
          {values.map(({icon: Icon, title, text}) =>
            <li key={title}>
              <span className="about-icon"><Icon aria-hidden="true" size={23}/></span>
              <div><h3>{title}</h3><p>{text}</p></div>
            </li>
          )}
        </ul>
      </section>

      <section className="about-partner" aria-labelledby="about-partner-title">
        <div>
          <h2 id="about-partner-title">Run a pet shop, clinic or grooming studio?</h2>
          <p>Find out how your business can reach pet owners through PetMeta.</p>
        </div>
        <Link className="about-btn" href="/business">Explore PetMeta Business <ArrowRight aria-hidden="true" size={18}/></Link>
      </section>
    </main>
  </SitePage>;
}
