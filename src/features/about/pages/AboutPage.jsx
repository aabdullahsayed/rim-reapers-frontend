import PageHeader from '@/components/common/PageHeader';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <section className="min-h-screen bg-black text-white pb-20">
      <PageHeader title="About Us" description="FR-02" />

      {/* Kerb accent line */}
      <div className="h-2 w-full bg-[repeating-linear-gradient(115deg,#DC2626_0_26px,#fff_26px_52px)] mb-12" />

      <div className="mx-auto max-w-4xl px-6">
        {/* Intro Hero */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black uppercase tracking-tighter sm:text-5xl">
            We are the <span className="text-red-600 italic">Rim Reapers</span>
          </h2>
          <p className="mt-4 text-lg text-neutral-400 max-w-2xl mx-auto">
            The official <strong>IUBAT FSAE EV Team</strong>. A collective of engineers, 
            designers, and innovators dedicated to pushing the boundaries of electric 
            motorsport.
          </p>
        </div>

        {/* Our Mission */}
        <div className="mb-16">
          <h3 className="text-xl font-bold uppercase tracking-widest text-white border-b-2 border-red-600 pb-2 mb-6">
            Our Mission
          </h3>
          <p className="text-neutral-300 leading-relaxed">
            Representing the International University of Business Agriculture and Technology (IUBAT), 
            we design, build, and race a high-performance electric Formula-style race car. 
            Our team competes in Formula Student / FSAE events, where we apply classroom 
            theory to real-world engineering challenges. We strive to be a leading force in 
            sustainable motorsport, fostering the next generation of EV engineers.
          </p>
        </div>

        {/* What We Do / Pillars Grid */}
        <div className="mb-16">
          <h3 className="text-xl font-bold uppercase tracking-widest text-white border-b-2 border-red-600 pb-2 mb-6">
            What We Do
          </h3>
          <div className="grid gap-6 sm:grid-cols-2">
            {[
              {
                title: 'Engineering & Design',
                desc: 'From CAD modeling the tubular chassis to designing the custom battery pack and aerodynamic packages.',
              },
              {
                title: 'Manufacturing',
                desc: 'Hands-on fabrication, from TIG welding the steel frame to assembling the high-voltage powertrain.',
              },
              {
                title: 'Business & Sponsorship',
                desc: 'Managing the team finances, securing sponsorships, and pitching our vision to industry leaders.',
              },
              {
                title: 'Competition',
                desc: 'Testing on the track, tuning suspension, and competing against universities globally in FSAE events.',
              },
            ].map((item, i) => (
              <div 
                key={i} 
                className="group rounded-lg border border-neutral-800 bg-neutral-900/50 p-6 transition-all hover:border-red-600/50 hover:bg-neutral-900"
              >
                <h4 className="text-lg font-bold text-white group-hover:text-red-500 transition-colors mb-2">
                  {item.title}
                </h4>
                <p className="text-sm text-neutral-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center bg-neutral-900/40 border border-neutral-800 rounded-lg p-10">
          <h3 className="text-2xl font-bold text-white mb-4">Want to be part of the team?</h3>
          <p className="text-neutral-400 mb-6">
            We are always looking for driven individuals from any discipline to join our crew.
          </p>
          <Link
            to="/recruitment"
            className="inline-flex items-center justify-center rounded-md bg-red-600 px-8 py-3 font-bold text-white uppercase tracking-wide transition-all hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-black"
          >
            Join the Crew
          </Link>
        </div>
      </div>
    </section>
  );
}