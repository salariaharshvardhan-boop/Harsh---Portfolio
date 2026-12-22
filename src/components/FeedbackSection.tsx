import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, Star } from 'lucide-react';

const samples = [
  { name: 'Aarav Mehta', project: 'Video editing', rating: 5, text: 'The cut on the first beat pulled me in. I replayed the intro just to see how you timed it.' },
  { name: 'Priya Shah', project: 'Website design', rating: 4, text: 'The big project previews made it easy to pick a favorite. I’d love to see the mobile layouts too.' },
  { name: 'Kabir Rao', project: 'Thumbnail Design', rating: 5, text: 'I liked how the last line answered the question from the opening. It gave the whole piece a satisfying ending.' },
];

const scores = [1, 2, 3, 4, 5];
const limit = 500;

export default function FeedbackSection() {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const sending = status === 'sending';

  const [name, setName] = useState('');
  const [publish, setPublish] = useState(false);
  const [project, setProject] = useState('');
  const [notice, setNotice] = useState('');
  const [reviews, setReviews] = useState<typeof samples>([]);
  const [token] = useState(() => window.location.hash.match(/^#feedback\?invite=([\w.-]+)$/)?.[1]);

  useEffect(() => {
    fetch('/api/feedback').then(r => r.json()).then(data => {
      if (Array.isArray(data)) setReviews(data);
    }).catch(() => {});
    if (!token) return;
    let active = true;
    async function check() {
      try {
        const response = await fetch('/api/feedback', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token, action: 'check' }),
        });
        if (!active) return;
        if (response.ok) setProject((await response.json()).project);
        else setNotice(response.status === 409 ? 'Feedback has already been received for this service.' :
          response.status === 403 ? 'This invitation is invalid or expired.' : 'Unable to check your invitation. Please refresh.');
      } catch { if (active) setNotice('Unable to check your invitation. Please refresh.'); }
      if (active) requestAnimationFrame(() => document.getElementById('feedback')?.scrollIntoView());
    }
    check();
    return () => { active = false; };
  }, [token]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!project || sending || !rating || !name.trim() || !message.trim()) return;
    setStatus('sending');
    const review = { name: name.trim(), text: message.trim(), project, rating };
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...review, token, publish }),
      });
      if (response.status === 403 || response.status === 409) {
        setProject('');
        setNotice('This invitation has expired or has already been used.');
        return;
      }
      if (!response.ok || !(await response.json()).success) throw new Error();
      if (publish) setReviews(previous => [review, ...previous].slice(0, 6));
      setProject('');
      setNotice('Thanks, ' + review.name + '! Your feedback has been received.');
      setStatus('sent');
      history.replaceState(null, '', '#feedback');
    } catch { setStatus('error'); }
  }

  return (
    <section id="feedback" aria-labelledby="feedback-title" className="mx-auto max-w-[1220px] px-6 py-16 md:px-10 md:py-24">
      <div className={project ? 'grid items-center gap-10 lg:grid-cols-[1fr_48%]' : ''}>
        <div>
          <p className="flex items-center gap-4 text-xs uppercase tracking-[.25em]">
            <span className="h-px w-10 bg-current" />Feedback
          </p>
          <h2 id="feedback-title" className="hero-heading my-6 text-[clamp(2.5rem,12vw,5.5rem)] font-black uppercase leading-[.98] tracking-tight lg:text-[min(7vw,5.5rem)]">
            {project ? <>What do<br />you think?</> : 'Client feedback'}
          </h2>
          {project && <p className="max-w-md text-xl font-light text-[#d7e2ea]/75 break-words">
            How did your {project} project turn out? Tell me what worked well and what I could improve.
          </p>}
          <p role="status" className="break-words">{notice}</p>
        </div>
        {project && <form onSubmit={submit} className="rounded-[26px] border border-white/10 bg-[#151516] p-5 sm:p-10">
          <label className="block mb-6 text-lg">Your name
            <input required autoComplete="name" maxLength={60} disabled={sending} value={name}
              onChange={e => setName(e.target.value)} placeholder="Enter your name"
              className="block w-full mt-2 rounded-xl bg-[#0d0d0e] border border-white/15 p-3 text-base" />
          </label>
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
          <label className="flex items-start gap-3 mb-6 text-sm text-[#d7e2ea]/80"><input type="checkbox" className="mt-1" disabled={sending} checked={publish} onChange={e => setPublish(e.target.checked)} />Show my name, service, rating and review publicly on this site. Leave unchecked to keep feedback private.</label>
          <button type="submit" disabled={sending || !name.trim() || !message.trim() || !rating}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(123deg,#18011F_7%,#B600A8_37%,#7621B0_72%,#BE4C00_100%)] py-4 text-sm font-medium uppercase tracking-widest text-white outline-2 -outline-offset-3 outline-white transition enabled:cursor-pointer enabled:hover:brightness-125 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-75">
            {sending ? 'Sending…' : 'Send feedback'} <ArrowUpRight size={18} />
          </button>
          <div role="status" className="text-center text-sm">
            {status === 'error' && <p className="mt-4">Couldn’t send your feedback. Please try again.</p>}
          </div>
        </form>}
      </div>
      {reviews.length > 0 && (
        <h3 className="mt-16 mb-5 text-xs uppercase tracking-[.25em]">Client reviews</h3>
      )}
      <div className={`grid gap-4 md:grid-cols-3${reviews.length ? '' : ' mt-16'}`}>
        {(reviews.length ? reviews : samples).map(({ name, project, rating, text }, index) => (
          <figure key={index} className="rounded-3xl border border-white/10 bg-[#151516] p-6">
            <figcaption className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 break-words">{name}<div className="text-sm font-light text-[#d7e2ea]/65">{project}</div></div>
              <span className="flex gap-1" role="img" aria-label={rating + ' out of 5 stars'}>
                {scores.map(score => <Star key={score} size={15} fill={score <= rating ? 'currentColor' : 'none'} />)}
              </span>
            </figcaption>
            <blockquote className="mt-4 break-words font-light leading-relaxed text-[#d7e2ea]/75">“{text}”</blockquote>
          </figure>
        ))}
      </div>
    </section>
  );
}

