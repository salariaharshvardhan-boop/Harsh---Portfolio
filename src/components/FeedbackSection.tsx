import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Star } from 'lucide-react';

const samples = [
  { project: 'Video editing', rating: 5, text: 'The cut on the first beat pulled me in. I replayed the intro just to see how you timed it.' },
  { project: 'Website design', rating: 4, text: 'The big project previews made it easy to pick a favorite. I’d love to see the mobile layouts too.' },
  { project: 'Script writing', rating: 5, text: 'I liked how the last line answered the question from the opening. It gave the whole piece a satisfying ending.' },
];

const scores = [1, 2, 3, 4, 5];
const limit = 500;

export default function FeedbackSection() {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const sending = status === 'sending';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || !rating || !message.trim()) return;
    const key = import.meta.env.VITE_WEB3FORMS_KEY;
    if (!key) return setStatus('error');
    setStatus('sending');
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: key,
          subject: 'Portfolio feedback (' + rating + '/5)',
          from_name: 'Portfolio Website',
          rating: rating + '/5',
          message: message.trim(),
          botcheck: new FormData(event.currentTarget).get('botcheck'),
        }),
      });
      if (!response.ok || !(await response.json()).success) {
        setStatus('error');
        return;
      }
      setMessage('');
      setRating(0);
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  }

  return (
    <section id="feedback" aria-labelledby="feedback-title" className="mx-auto max-w-[1220px] px-6 py-16 md:px-10 md:py-24">
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_48%]">
        <div>
          <p className="flex items-center gap-4 text-xs uppercase tracking-[.25em]">
            <span className="h-px w-10 bg-current" />Feedback
          </p>
          <h2 id="feedback-title" className="hero-heading my-6 text-[clamp(2.5rem,12vw,5.5rem)] font-black uppercase leading-[.98] tracking-tight lg:text-[min(7vw,5.5rem)]">
            What do<br />you think?
          </h2>
          <p className="max-w-md text-lg font-light text-[#d7e2ea]/75 md:text-xl">
            Which project caught your eye? I’d love to hear what stood out and what I could improve.
          </p>
        </div>
        <form onSubmit={submit} className="rounded-[26px] border border-white/10 bg-[#151516] p-5 sm:p-10">
          <input hidden type="checkbox" name="botcheck" tabIndex={-1} />
          <fieldset disabled={sending}>
            <legend className="text-lg">How would you rate my work?</legend>
            <div className="mt-2 mb-6 flex" onMouseLeave={() => setHover(0)}>
              {scores.map(score => (
                <label key={score} className="grid size-11 cursor-pointer place-items-center sm:size-12" onMouseEnter={() => setHover(score)}>
                  <input className="peer sr-only" type="radio" name="rating" value={score} required checked={rating === score}
                    aria-label={score + (score === 1 ? ' star' : ' stars')}
                    onChange={() => { setRating(score); setStatus('idle'); }} />
                  <Star size={36} strokeWidth={1.4} className="rounded peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2"
                    fill={score <= (hover || rating) ? 'currentColor' : 'none'}
                    color={score <= (hover || rating) ? 'currentColor' : '#77818b'} />
                </label>
              ))}
            </div>
          </fieldset>
          <label htmlFor="feedback-message" className="text-lg">Your feedback</label>
          <div className="mt-3 mb-7 rounded-2xl border border-white/15 bg-[#0d0d0e] p-4 focus-within:border-[#d7e2ea]">
            <textarea id="feedback-message" required disabled={sending} maxLength={limit} value={message}
              onChange={event => { setMessage(event.target.value); setStatus('idle'); }}
              placeholder="Share your thoughts…" className="block min-h-24 w-full resize-y font-light outline-none" />
            <div className="text-right text-sm text-[#d7e2ea]/65">{message.length} / {limit}</div>
          </div>
          <button type="submit" disabled={sending || !message.trim() || !rating}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(123deg,#18011F_7%,#B600A8_37%,#7621B0_72%,#BE4C00_100%)] py-4 text-sm font-medium uppercase tracking-widest text-white outline-2 -outline-offset-3 outline-white transition enabled:cursor-pointer enabled:hover:brightness-125 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-75">
            {sending ? 'Sending…' : 'Send feedback'} <ArrowUpRight size={18} />
          </button>
          <div role="status" className="text-center text-sm">
            {status === 'sent' && <p className="mt-4">Thanks! Your feedback was sent.</p>}
            {status === 'error' && <p className="mt-4">Couldn’t send your feedback. Try again or <a className="underline" href="mailto:salariaharshvardhan@gmail.com">email me directly</a>.</p>}
          </div>
        </form>
      </div>
      <h3 className="mt-16 mb-5 text-xs uppercase tracking-[.25em]">Sample feedback</h3>
      <div className="grid gap-4 md:grid-cols-3">
        {samples.map(({ project, rating, text }) => (
          <figure key={project} className="rounded-3xl border border-white/10 bg-[#151516] p-6">
            <figcaption className="flex flex-wrap items-center justify-between gap-3">
              {project}
              <span className="flex gap-1" role="img" aria-label={rating + ' out of 5 stars'}>
                {scores.map(score => <Star key={score} size={15} fill={score <= rating ? 'currentColor' : 'none'} />)}
              </span>
            </figcaption>
            <blockquote className="mt-4 font-light leading-relaxed text-[#d7e2ea]/75">“{text}”</blockquote>
          </figure>
        ))}
      </div>
    </section>
  );
}
