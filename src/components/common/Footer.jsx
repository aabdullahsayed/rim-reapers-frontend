import { Link } from 'react-router-dom';

/* Add your real profiles here. An entry with no url is shown, but is not clickable. */
const SOCIALS = [
  { name: 'Facebook', handle: '', url: '' },
  { name: 'Instagram', handle: '', url: '' },
  { name: 'LinkedIn', handle: '', url: '' },
  { name: 'YouTube', handle: '', url: '' },
];
const EMAIL = ''; // e.g. 'team@yourdomain.com'

const COLUMNS = [
  ['Explore', [['About', '/about'], ['Our car', '/engineering'], ['Team', '/team'], ['Competition', '/competition'], ['News', '/news']]],
  ['Get involved', [['Join the team', '/recruitment'], ['Track application', '/recruitment/track'], ['Workshops', '/workshops'], ['Become a sponsor', '/sponsors']]],
];

function Social({ name, handle, url }) {
  const content = (
    <>
      <strong>{name}</strong>
      <span>{handle || 'Coming soon'}</span>
      <i aria-hidden="true">&rarr;</i>
    </>
  );
  return url
    ? <a className="rrf-social" href={url} target="_blank" rel="noreferrer">{content}</a>
    : <span className="rrf-social is-empty">{content}</span>;
}

export default function Footer() {
  return (
    <footer className="rrf">
      <style>{css}</style>
      <div className="rrf-chequer" aria-hidden="true" />

      <div className="rrf-inner">
        <div className="rrf-brand">
          <Link to="/" className="rrf-logo">Rim <em>Reapers</em></Link>
          <p className="rrf-slogan">Rolling beyond speed</p>
          <p>A university Formula Student team building electric race cars.</p>
          {EMAIL && <a className="rrf-mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>}
        </div>

        {COLUMNS.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <h2>{title}</h2>
            <ul>
              {links.map(([label, to]) => <li key={to}><Link to={to}>{label}</Link></li>)}
            </ul>
          </nav>
        ))}

        <div>
          <h2>Follow the build</h2>
          {SOCIALS.map((s) => <Social key={s.name} {...s} />)}
        </div>
      </div>

      <div className="rrf-bottom">
        <span>&copy; {new Date().getFullYear()} Rim Reapers</span>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          Back to the grid &uarr;
        </button>
      </div>
    </footer>
  );
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;1,800;1,900&display=swap');

.rrf { --rrf-red: var(--red, #da1f2e); --rrf-display: 'Barlow Condensed', 'Arial Narrow', sans-serif; margin-top: 1.5rem; background: #1c1c1c; color: #b5b5b5; font-size: .9rem; }
.rrf-chequer { height: 16px; background: conic-gradient(#111 25%, #fff 0 50%, #111 0 75%, #fff 0) 0 0 / 16px 16px; border-bottom: 4px solid var(--rrf-red); }
.rrf a { color: inherit; }
.rrf a:hover { color: #fff; }
.rrf-inner { display: grid; grid-template-columns: 1.4fr 1fr 1fr 1.3fr; gap: 2.5rem; max-width: 1100px; margin: 0 auto; padding: 3.5rem 1.25rem 2.5rem; }
.rrf .rrf-logo { display: inline-block; color: #fff; font: italic 900 2.6rem/1 var(--rrf-display); text-transform: uppercase; }
.rrf-logo em { color: var(--rrf-red); }
.rrf p { margin: 0 0 .75rem; }
.rrf .rrf-slogan { margin-top: .25rem; color: #fff; font: 600 .85rem var(--rrf-display); letter-spacing: .32em; text-transform: uppercase; }
.rrf-mail { font-weight: 600; }
.rrf h2 { margin: 0 0 1rem; color: #fff; font: italic 800 1.25rem var(--rrf-display); letter-spacing: .06em; text-transform: uppercase; }
.rrf ul { margin: 0; padding: 0; list-style: none; }
.rrf li a { display: inline-block; padding: .25rem 0; transition: transform .2s, color .2s; }
.rrf li a:hover { transform: translateX(6px); }

.rrf-social { display: grid; grid-template-columns: 1fr auto; column-gap: 1rem; padding: .6rem .9rem; margin-bottom: .5rem; border: 1px solid #383838; border-left: 4px solid var(--rrf-red); transition: background-color .2s; }
a.rrf-social:hover { background: var(--rrf-red); }
a.rrf-social:hover span, a.rrf-social:hover i { color: #fff; }
.rrf-social strong { color: #fff; font: italic 800 1.1rem var(--rrf-display); text-transform: uppercase; }
.rrf-social span { grid-column: 1; color: #8f8f8f; font-size: .8rem; overflow-wrap: anywhere; }
.rrf-social i { grid-column: 2; grid-row: 1 / span 2; align-self: center; font-style: normal; transition: transform .2s; }
a.rrf-social:hover i { transform: translateX(4px); }
.rrf-social.is-empty { border-left-color: #555; }
.rrf-social.is-empty i { visibility: hidden; }

.rrf-bottom { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; max-width: 1100px; margin: 0 auto; padding: 1.25rem; border-top: 1px solid #333; }
.rrf-bottom button { padding: .5rem 1rem; border: 1px solid #555; background: transparent; color: #fff; font: italic 800 .95rem var(--rrf-display); letter-spacing: .06em; text-transform: uppercase; cursor: pointer; }
.rrf-bottom button:hover { background: var(--rrf-red); border-color: var(--rrf-red); }

@media (max-width: 900px) { .rrf-inner { grid-template-columns: 1fr 1fr; } .rrf-brand, .rrf-inner > div:last-child { grid-column: 1 / -1; } }
`;