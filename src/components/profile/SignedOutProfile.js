import Image from "next/image";
import Link from "next/link";

// /profile for someone who isn't signed in: what signing in gives them, and
// one button (the header has the plain "Sign in"). The pictures are photos from the dictionary.
const PHOTOS = ["hawker-centre", "laksa", "tiled-floor"];
const GIVES = [
  ["read", "Keep your place", "Your saved words, points and streak are there on any phone or computer you sign in on."],
  ["headphones-in-hand", "Hear your own voice", "The words you record are kept together here, so you can play them back."],
  ["telephone", "Record with family", "Send a link to a parent or grandparent. They can record without an account."],
];

// `finishing`: they've used Google, but the sign-up form isn't done.
export default function SignedOutProfile({ finishing, error }) {
  return (
    <>
      <section className="out-hero" aria-labelledby="out-title">
        <div className="out-text">
          <h1 id="out-title">{finishing ? "Almost there" : "Your words, your voice, your family"}</h1>
          <p>{finishing
            ? "Just a few details left to finish setting up your account."
            : "Sign in with your Google account to make this page yours."}</p>
          <Link href="/signin?next=/profile" className="btn btn-ink">{finishing ? "Finish setting up" : "Sign in to see your profile"}</Link>
          {error && <p role="alert" className="credit-name-error">{error}</p>}
        </div>
        <div className="out-photos" aria-hidden>
          {PHOTOS.map((p, i) => (
            <span key={p}><Image src={`/images/words/${p}.webp`} alt="" fill loading="eager" sizes={i ? "(max-width: 767px) 33vw, 200px" : "(max-width: 767px) 67vw, 400px"} /></span>
          ))}
        </div>
      </section>
      <section className="home-block" aria-labelledby="out-gives">
        <h2 id="out-gives">What you get when you sign in</h2>
        <ul className="home-grid ways-grid out-gives">
          {GIVES.map(([photo, title, text]) => (
            <li key={photo} className="home-card">
              <span className="ways-photo"><Image src={`/images/words/${photo}.webp`} alt="" fill sizes="(max-width: 767px) 112px, 360px" /></span>
              <span className="ways-text"><strong>{title}</strong><span>{text}</span></span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
