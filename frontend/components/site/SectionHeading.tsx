import Reveal from "./Reveal";

export default function SectionHeading({ kicker, title, accent, body }: { kicker: string; title: string; accent?: string; body?: string }) {
  return (
    <Reveal className="mx-auto mb-14 max-w-3xl text-center">
      <p className="label mb-4 text-gold-dim">{kicker}</p>
      <h2 className="font-serif text-5xl italic leading-[1.05] text-cream-0 sm:text-6xl">
        {title} {accent && <span className="text-gold">{accent}</span>}
      </h2>
      {body && <p className="mx-auto mt-5 max-w-xl leading-relaxed text-cream-1">{body}</p>}
    </Reveal>
  );
}
