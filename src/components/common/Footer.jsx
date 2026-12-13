
const socialLinks = [
  { name: "Instagram", url: "https://www.instagram.com/YOUR_USERNAME/" },
  { name: "Facebook", url: "https://www.facebook.com/YOUR_USERNAME/" },
  { name: "LinkedIn", url: "https://www.linkedin.com/company/YOUR_USERNAME/" },
  { name: "YouTube", url: "https://www.youtube.com/@YOUR_USERNAME" },
  { name: "GitHub", url: "https://github.com/YOUR_USERNAME" },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <>
      <footer className="footer">
        <div className="footer-inner">

          <div className="footer-main">

            {/* Brand */}
            <div className="footer-brand">
              <a href="/" className="footer-logo">
                RIM REAPERS<span>.</span>
              </a>

              <p className="footer-description">
                Engineering innovation. Pushing boundaries.
                Building the future of electric motorsport.
              </p>
            </div>

            {/* Social Media */}
            <div className="footer-connect">
              <h3>CONNECT WITH US</h3>

              <div className="footer-socials">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit Rim Reapers on ${social.name}`}
                  >
                    {social.name}
                    <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>
            </div>

          </div>

          {/* Bottom */}
          <div className="footer-bottom">
            <p>
              &copy; {currentYear} Rim Reapers. All rights reserved.
            </p>

            <p className="footer-caption">
              FORMULA STUDENT ELECTRIC
            </p>
          </div>

        </div>
      </footer>

      <style>{`
        .footer {
          padding: 3rem 1.5rem 1.25rem;
          background: #171717;
          color: #bbbbbb;
          font-size: .9rem;
          text-align: left;
          border-top: 3px solid #c62828;
        }

        .footer-inner {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
        }

        .footer-main {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 3rem;
          padding-bottom: 2.5rem;
        }

        .footer-brand {
          max-width: 380px;
        }

        .footer-logo {
          display: inline-block;
          color: #ffffff;
          font-size: 1.65rem;
          font-style: italic;
          font-weight: 900;
          letter-spacing: -.04em;
          text-decoration: none;
        }

        .footer-logo span {
          color: #c62828;
        }

        .footer-description {
          max-width: 340px;
          margin-top: .75rem;
          color: #999999;
          font-size: .85rem;
          line-height: 1.7;
        }

        .footer-connect h3 {
          margin-bottom: 1rem;
          color: #ffffff;
          font-size: .8rem;
          letter-spacing: .1em;
        }

        .footer-socials {
          display: flex;
          flex-wrap: wrap;
          gap: .75rem 1.5rem;
        }

        .footer-socials a {
          display: inline-flex;
          align-items: center;
          gap: .35rem;
          color: #bbbbbb;
          font-size: .8rem;
          font-weight: 700;
          text-decoration: none;
          text-transform: uppercase;
          transition: color .2s ease;
        }

        .footer-socials a span {
          color: #c62828;
          font-size: .9rem;
        }

        .footer-socials a:hover {
          color: #c62828;
        }

        .footer-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          padding-top: 1.25rem;
          border-top: 1px solid #444444;
        }

        .footer-bottom p {
          margin: 0;
          color: #999999;
          font-size: .75rem;
        }

        .footer-caption {
          color: #ffffff !important;
          font-weight: 800;
          letter-spacing: .12em;
        }

        @media (max-width: 700px) {
          .footer {
            padding: 2.25rem 1.25rem 1.25rem;
          }

          .footer-main {
            flex-direction: column;
            gap: 2rem;
            padding-bottom: 2rem;
          }

          .footer-brand {
            max-width: 100%;
          }

          .footer-socials {
            gap: .85rem 1.25rem;
          }

          .footer-bottom {
            flex-direction: column;
            align-items: flex-start;
            gap: .6rem;
          }
        }
      `}</style>
    </>
  );
}
