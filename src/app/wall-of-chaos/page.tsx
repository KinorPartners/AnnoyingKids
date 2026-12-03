'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FORMSUBMIT_ACTION, FORMSUBMIT_AJAX } from '@/lib/formsubmit';

interface WallEntry {
  id: number;
  name: string;
  age: number;
  caption: string;
  emoji: string;
  color: string;
}

const MOCK_WALL: WallEntry[] = [
  { id: 1, name: 'Alex K.', age: 10, caption: "Wearing my Glitch Hoodie at school drop-off. Teacher said it's too cool 😎", emoji: '🧒', color: '#ff2d78' },
  { id: 2, name: 'Maya S.', age: 12, caption: 'Got the sticker pack and covered my entire laptop. Mom is not happy 😂', emoji: '👧', color: '#00f0ff' },
  { id: 3, name: 'Jake T.', age: 8, caption: 'Matching with my best friend! Same hoodie different sizes lol', emoji: '🧒', color: '#39ff14' },
  { id: 4, name: 'Sofia R.', age: 11, caption: 'Wore the What\'s For Dinner tee to dinner and my dad laughed for 5 mins', emoji: '👧', color: '#fff200' },
  { id: 5, name: 'Leo W.', age: 9, caption: "This cap is literally attached to my head now. Can't take it off.", emoji: '🧒', color: '#a855f7' },
  { id: 6, name: 'Zara B.', age: 13, caption: "My whole squad ordered stickers. We're basically a gang now 😈", emoji: '👧', color: '#ff6b35' },
];

// FormSubmit drops or 500s on multipart posts for this alias, so the form sends
// only the text details and the parent emails the photo in a second step.
const PHOTO_EMAIL = 'hello@annoyingkids.com';
const CONSENT_VALUE =
  'Yes - submitter confirmed parent or legal guardian, 18+, and consents to posting';

interface SentEntry {
  name: string;
  age: string;
  caption: string;
}

function photoMailto(entry: SentEntry | null): string {
  const name = entry?.name || '';
  const subject = name ? `Wall of Chaos photo: ${name}` : 'Wall of Chaos photo';
  const lines = [
    'Hi AnnoyingKids,',
    '',
    'Here is my photo for the Wall of Chaos (attached).',
    '',
    `Child's first name: ${name}`,
    `Age: ${entry?.age || ''}`,
    `Caption: ${entry?.caption || ''}`,
    '',
    "I am the parent or legal guardian of the child in this photo, I am 18 or older, and I agree to it being posted on annoyingkids.com with the first name, age and caption above.",
  ];
  return `mailto:${PHOTO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
}

const inputClass =
  'w-full bg-dark-surface border border-dark-border rounded-lg px-4 py-3 font-space text-white placeholder-gray-600 focus:outline-none focus:border-neon-pink/50 focus:shadow-[0_0_10px_rgba(255,45,120,0.2)] transition-all';

export default function WallOfChaosPage() {
  const [submitted, setSubmitted] = useState(false);
  const [sent, setSent] = useState<SentEntry | null>(null);
  const [votes, setVotes] = useState<Record<number, number>>({});
  const [userVotes, setUserVotes] = useState<Set<number>>(new Set());

  React.useEffect(() => {
    // FormSubmit redirects back here with ?sent=1 after a successful post.
    if (new URLSearchParams(window.location.search).get('sent') === '1') setSubmitted(true);
    try {
      const v = localStorage.getItem('ak_wall_votes');
      if (v) setVotes(JSON.parse(v));
      const uv = localStorage.getItem('ak_user_votes');
      if (uv) setUserVotes(new Set(JSON.parse(uv)));
    } catch {}
  }, []);

  const handleVote = (id: number) => {
    if (userVotes.has(id)) return;
    const newVotes = { ...votes, [id]: (votes[id] || 0) + 1 };
    const newUserVotes = new Set(Array.from(userVotes).concat(id));
    setVotes(newVotes);
    setUserVotes(newUserVotes);
    try {
      localStorage.setItem('ak_wall_votes', JSON.stringify(newVotes));
      localStorage.setItem('ak_user_votes', JSON.stringify(Array.from(newUserVotes)));
    } catch {}
  };
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const entry: SentEntry = {
      name: String(data.get('child_first_name') || '').trim(),
      age: String(data.get('age') || '').trim(),
      caption: String(data.get('caption') || '').trim(),
    };
    // Bots fill the hidden _honey field; skip the send but show the same screen.
    if (!data.get('_honey')) {
      fetch(FORMSUBMIT_AJAX, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `Wall of Chaos Submission (parent): ${entry.name}`,
          _template: 'table',
          email: String(data.get('email') || '').trim(),
          child_first_name: entry.name,
          age: entry.age,
          caption: entry.caption,
          parent_consent: CONSENT_VALUE,
          photo: `Parent will email it to ${PHOTO_EMAIL}`,
        }),
      }).catch(() => {});
    }
    setSent(entry);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="font-bungee leading-tight">
          <span className="block text-5xl sm:text-7xl text-white" style={{ textShadow: '0 0 15px rgba(255,255,255,0.1)' }}>
            WALL OF
          </span>
          <span
            className="block text-6xl sm:text-8xl text-neon-pink"
            style={{ textShadow: '0 0 30px rgba(255,45,120,0.6)' }}
          >
            CHAOS
          </span>
        </h1>
        <p className="font-space text-gray-400 text-lg sm:text-xl max-w-2xl mx-auto mt-6">
          Real kids. Real chaos. Parents: send us a pic of your kid in AnnoyingKids gear and{' '}
          <span className="text-neon-green">they could join the wall.</span>
        </p>
      </section>

      {/* Submission Form */}
      <section id="submit-form" className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-dark-card border border-dark-border rounded-2xl p-8">
          <h2 className="font-bungee text-2xl text-white mb-2">
            PARENTS: GET YOUR KID ON THE WALL 📸
          </h2>
          <p className="font-space text-gray-500 text-sm mb-6">
            This form is for parents and legal guardians aged 18 or older. Kids, ask a grown-up to send it for you.
          </p>

          {submitted ? (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">📸</div>
              <p className="font-bungee text-xl text-neon-green mb-3">
                STEP 2: EMAIL US THE PHOTO
              </p>
              <p className="font-space text-gray-400 leading-relaxed">
                Got your details, thanks! Now email the photo to{' '}
                <span className="text-white">{PHOTO_EMAIL}</span> from the email address you just entered, so we
                can match it to your form. We review every photo before anything goes on the wall.
              </p>
              <a
                href={photoMailto(sent)}
                className="inline-block mt-6 px-8 py-4 bg-neon-pink text-white font-bungee text-lg uppercase rounded-lg
                  shadow-[0_0_20px_rgba(255,45,120,0.4)] hover:shadow-[0_0_30px_rgba(255,45,120,0.7)]
                  hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
              >
                EMAIL THE PHOTO 📧
              </a>
              <p className="font-space text-gray-600 text-xs mt-3">
                Button not opening your email? Send it to {PHOTO_EMAIL} with the subject
                &ldquo;Wall of Chaos photo{sent?.name ? `: ${sent.name}` : ''}&rdquo;.
              </p>
              <button
                onClick={() => { setSubmitted(false); setSent(null); }}
                className="mt-6 px-6 py-2 border border-neon-pink/50 text-neon-pink font-space text-sm rounded-lg hover:bg-neon-pink/10 transition-all"
              >
                Submit another entry
              </button>
            </div>
          ) : (
            <form
              action={FORMSUBMIT_ACTION}
              method="POST"
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              <input type="hidden" name="_subject" value="Wall of Chaos Submission (parent)" />
              <input type="hidden" name="_captcha" value="false" />
              <input type="hidden" name="_template" value="table" />
              <input type="hidden" name="_next" value="https://annoyingkids.com/wall-of-chaos?sent=1#submit-form" />
              <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

              <div>
                <label className="block font-bungee text-sm text-gray-400 mb-2">
                  PARENT OR GUARDIAN EMAIL <span className="text-neon-pink">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="you@email.com"
                  className={inputClass}
                />
                <p className="font-space text-gray-600 text-xs mt-1">
                  Never shown on the wall. Used only to reach you about this photo or to take it down.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 items-end">
                <div className="col-span-2">
                  <label className="block font-bungee text-sm text-gray-400 mb-2">
                    CHILD&apos;S FIRST NAME <span className="text-neon-pink">*</span>
                  </label>
                  <input
                    type="text"
                    name="child_first_name"
                    required
                    maxLength={24}
                    placeholder="e.g. Alex"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block font-bungee text-sm text-gray-400 mb-2">
                    AGE <span className="text-gray-600 font-space text-xs normal-case">(optional)</span>
                  </label>
                  <input
                    type="number"
                    name="age"
                    min={1}
                    max={18}
                    placeholder="e.g. 11"
                    className={inputClass}
                  />
                </div>
              </div>
              <p className="font-space text-gray-600 text-xs -mt-3">
                First name or nickname only. Please leave out last names, schools and locations.
              </p>

              <div>
                <label className="block font-bungee text-sm text-gray-400 mb-2">
                  CAPTION <span className="text-neon-pink">*</span>
                </label>
                <input
                  type="text"
                  name="caption"
                  required
                  placeholder="Tell us what's going on in the pic..."
                  className={inputClass}
                />
              </div>

              <div className="flex items-center gap-4 w-full bg-dark-surface border-2 border-dashed border-dark-border rounded-xl px-4 py-5">
                <span className="text-4xl">📷</span>
                <div>
                  <p className="font-bungee text-gray-400 text-sm">THE PHOTO COMES NEXT</p>
                  <p className="font-space text-gray-600 text-xs mt-1">
                    After you press the button, we&apos;ll show you where to email it. JPG or PNG works best.
                  </p>
                </div>
              </div>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="parent_consent"
                  value={CONSENT_VALUE}
                  required
                  className="mt-1 h-4 w-4 flex-shrink-0 accent-[#ff2d78]"
                />
                <span className="font-space text-gray-400 text-sm leading-relaxed">
                  I am the parent or legal guardian of the child in the photo I will send and I am 18 or older. I give AnnoyingKids
                  permission to post that photo with my child&apos;s first name, age and caption on annoyingkids.com,
                  and I can ask for it to be removed at any time (see our{' '}
                  <Link href="/privacy" className="text-neon-blue underline">Privacy Policy</Link>).{' '}
                  <span className="text-neon-pink">*</span>
                </span>
              </label>

              <button
                type="submit"
                className="w-full py-4 bg-neon-pink text-white font-bungee text-lg uppercase rounded-lg
                  shadow-[0_0_20px_rgba(255,45,120,0.4)] hover:shadow-[0_0_30px_rgba(255,45,120,0.7)]
                  hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
              >
                JOIN THE WALL 📸
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="text-center mb-12">
          <h2 className="font-bungee text-3xl sm:text-4xl text-white">
            THE WALL 🧱
          </h2>
          <p className="font-space text-gray-500 mt-2">
            These kids are living their best chaotic lives.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {MOCK_WALL.map((entry) => (
            <div
              key={entry.id}
              className="bg-dark-card border border-dark-border rounded-2xl overflow-hidden transition-all duration-300
                hover:scale-[1.02]"
              style={{
                borderColor: `${entry.color}40`,
                boxShadow: `0 0 0 0 ${entry.color}00`,
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.boxShadow = `0 0 20px ${entry.color}30`;
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.boxShadow = `0 0 0 0 ${entry.color}00`;
              }}
            >
              {/* Emoji placeholder */}
              <div
                className="h-48 flex items-center justify-center text-8xl relative overflow-hidden"
                style={{ background: `${entry.color}15` }}
              >
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    background: `radial-gradient(circle at center, ${entry.color} 0%, transparent 70%)`,
                  }}
                />
                <span className="relative z-10 select-none">{entry.emoji}</span>

                {/* Scanline overlay */}
                <div
                  className="absolute inset-0 opacity-[0.04] pointer-events-none"
                  style={{
                    background:
                      'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.1) 2px, rgba(255,255,255,0.1) 4px)',
                  }}
                />
              </div>

              {/* Info */}
              <div className="p-5">
                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  <span
                    className="font-bungee text-sm"
                    style={{ color: entry.color }}
                  >
                    {entry.name}
                  </span>
                  {entry.age && (
                    <span className="px-2 py-0.5 bg-dark-surface border border-dark-border rounded-full font-space text-xs text-gray-500">
                      age {entry.age}
                    </span>
                  )}
                </div>
                <p className="font-space text-gray-400 text-sm italic leading-relaxed">
                  &ldquo;{entry.caption}&rdquo;
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <button
                    onClick={() => handleVote(entry.id)}
                    disabled={userVotes.has(entry.id)}
                    className={`flex items-center gap-2 px-4 py-1.5 rounded-full font-bungee text-xs transition-all
                      ${userVotes.has(entry.id)
                        ? 'bg-dark-surface border border-dark-border text-gray-500 cursor-default'
                        : 'border border-neon-pink/40 text-neon-pink hover:bg-neon-pink/10 hover:border-neon-pink/80 active:scale-95'}`}
                  >
                    <span>{userVotes.has(entry.id) ? '❤️' : '🤍'}</span>
                    <span>{votes[entry.id] || 0}</span>
                    <span>{userVotes.has(entry.id) ? 'Vibed' : 'Vibe'}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 text-center">
        <div className="bg-dark-card border border-dark-border rounded-2xl p-10">
          <p className="font-bungee text-2xl sm:text-3xl text-gray-500 mb-4">
            YOUR PHOTO COULD BE HERE 👆
          </p>
          <p className="font-space text-gray-500 mb-8">
            Is your kid rocking AnnoyingKids gear? Send us a pic and we&apos;ll put them on the wall.
          </p>
          <a
            href="#submit-form"
            className="inline-block px-8 py-4 bg-neon-pink text-white font-bungee text-lg uppercase rounded-lg
              shadow-[0_0_20px_rgba(255,45,120,0.4)] hover:shadow-[0_0_30px_rgba(255,45,120,0.7)]
              hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
          >
            PARENTS: SUBMIT A PHOTO 📸
          </a>
          <div className="mt-6">
            <Link
              href="/products"
              className="font-space text-gray-600 text-sm hover:text-neon-blue transition-colors"
            >
              Don&apos;t have gear yet? Get some →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
