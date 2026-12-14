import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ARTICLES, getArticle, type Article } from '@/lib/blog';
import { articleMetaDescription, seoTitle } from '@/lib/meta';
import type { Metadata } from 'next';

export function generateStaticParams() {
  return ARTICLES.map(a => ({ slug: a.slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  const description = articleMetaDescription(article);
  return {
    title: seoTitle(article.title),
    description,
    alternates: { canonical: `https://annoyingkids.com/blog/${article.slug}` },
    openGraph: {
      title: article.title,
      description,
      type: 'article',
      publishedTime: article.date,
      url: `https://annoyingkids.com/blog/${article.slug}`,
      siteName: 'AnnoyingKids',
      images: [{ url: 'https://annoyingkids.com/opengraph-image.png', width: 1200, height: 630, alt: 'AnnoyingKids' }],
    },
    twitter: {
      card: 'summary_large_image',
      images: ['https://annoyingkids.com/opengraph-image.png'],
    },
  };
}

/**
 * A short list of genuinely related posts: same category first, then the
 * newest of the rest. Listing every article on every post made all posts look
 * near-identical to Google and diluted internal links ("Crawled - currently
 * not indexed"); /blog still links to every article.
 */
const RELATED_COUNT = 5;
function relatedArticles(article: Article): Article[] {
  const others = ARTICLES.filter(a => a.slug !== article.slug);
  const byNewest = (a: Article, b: Article) => b.date.localeCompare(a.date);
  const sameCategory = others.filter(a => a.category === article.category).sort(byNewest);
  const rest = others.filter(a => a.category !== article.category).sort(byNewest);
  return [...sameCategory, ...rest].slice(0, RELATED_COUNT);
}

const CARD_COLORS = [
  { bg: 'rgba(255,45,120,0.12)',  border: 'rgba(255,45,120,0.3)',  text: '#ff2d78',  num: '#ff2d78'  },
  { bg: 'rgba(0,240,255,0.10)',   border: 'rgba(0,240,255,0.3)',   text: '#00f0ff',  num: '#00f0ff'  },
  { bg: 'rgba(57,255,20,0.10)',   border: 'rgba(57,255,20,0.3)',   text: '#39ff14',  num: '#39ff14'  },
  { bg: 'rgba(255,242,0,0.10)',   border: 'rgba(255,242,0,0.3)',   text: '#fff200',  num: '#fff200'  },
  { bg: 'rgba(168,85,247,0.12)',  border: 'rgba(168,85,247,0.3)',  text: '#a855f7',  num: '#a855f7'  },
];

// Render article content with infographic-style numbered cards
function renderContent(content: string) {
  const paragraphs = content.split('\n\n');
  const nodes: React.ReactNode[] = [];
  let cardIndex = 0;
  let i = 0;

  while (i < paragraphs.length) {
    const para = paragraphs[i];

    // Numbered heading like **1. Title** or **Stage 1: Title**
    const numberedHeading = para.match(/^\*\*(\d+)[.:]\s*(.+)\*\*$/);
    if (numberedHeading) {
      const num = numberedHeading[1];
      const title = numberedHeading[2];
      const body = paragraphs[i + 1] && !paragraphs[i + 1].startsWith('**') ? paragraphs[i + 1] : '';
      const col = CARD_COLORS[cardIndex % CARD_COLORS.length];
      cardIndex++;

      nodes.push(
        <div
          key={i}
          className="rounded-2xl p-5 flex gap-4 items-start mb-4"
          style={{ background: col.bg, border: `1px solid ${col.border}` }}
        >
          {/* Number badge */}
          <div
            className="shrink-0 w-11 h-11 rounded-xl flex items-center justify-center font-bungee text-xl"
            style={{ background: col.bg, border: `2px solid ${col.border}`, color: col.num, boxShadow: `0 0 12px ${col.border}` }}
          >
            {num}
          </div>

          <div className="flex-1 min-w-0">
            <p className="font-bungee text-white text-base leading-snug mb-2" style={{ textShadow: `0 0 12px ${col.text}55` }}>
              {title}
            </p>
            {body && (
              <p className="font-space text-gray-300 text-sm leading-relaxed">
                {inlineBold(body, col.text)}
              </p>
            )}
          </div>
        </div>
      );

      i += body ? 2 : 1;
      continue;
    }

    // Non-numbered heading **Some Title**
    if (para.startsWith('**') && para.endsWith('**') && !para.slice(2).includes('**')) {
      nodes.push(
        <h3 key={i} className="font-bungee text-neon-pink text-lg mt-8 mb-3">
          {para.slice(2, -2)}
        </h3>
      );
      i++;
      continue;
    }

    // Plain paragraph (intro / outro)
    nodes.push(
      <p key={i} className="font-space text-gray-300 leading-relaxed mb-5 text-base">
        {inlineBold(para, '#ff2d78')}
      </p>
    );
    i++;
  }

  return nodes;
}

function inlineBold(text: string, color: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, j) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={j} style={{ color, fontWeight: 700 }}>{part.slice(2, -2)}</strong>;
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      return <Link key={j} href={linkMatch[2]} style={{ color, textDecoration: 'underline' }}>{linkMatch[1]}</Link>;
    }
    return part;
  });
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    datePublished: article.date,
    dateModified: article.date,
    inLanguage: 'en',
    url: `https://annoyingkids.com/blog/${article.slug}`,
    author: { '@type': 'Organization', name: 'AnnoyingKids', url: 'https://annoyingkids.com' },
    publisher: {
      '@type': 'Organization',
      name: 'AnnoyingKids',
      url: 'https://annoyingkids.com',
      logo: { '@type': 'ImageObject', url: 'https://annoyingkids.com/logo.png' },
    },
    mainEntityOfPage: `https://annoyingkids.com/blog/${article.slug}`,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://annoyingkids.com' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://annoyingkids.com/blog' },
      { '@type': 'ListItem', position: 3, name: article.title, item: `https://annoyingkids.com/blog/${article.slug}` },
    ],
  };

  return (
    <div className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {/* Breadcrumb */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-0">
        <nav className="flex items-center gap-2 font-space text-sm" aria-label="Breadcrumb">
          <Link href="/" className="text-gray-500 hover:text-neon-pink transition-colors">Home</Link>
          <span className="text-gray-700">/</span>
          <Link href="/blog" className="text-gray-500 hover:text-neon-pink transition-colors">Blog</Link>
          <span className="text-gray-700">/</span>
          <span className="text-neon-pink truncate max-w-[200px]">{article.title}</span>
        </nav>
      </section>
      {/* Header */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
        <div className="flex items-center gap-3 mt-6 mb-4 flex-wrap">
          <span className="px-2 py-0.5 rounded-full text-xs font-space font-bold border text-neon-pink border-neon-pink/30 bg-neon-pink/10">
            {article.category}
          </span>
          <span className="font-space text-gray-600 text-xs">{article.readingTime}</span>
          <span className="font-space text-gray-600 text-xs">
            {new Date(article.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </div>
        <h1 className="font-bungee text-3xl sm:text-5xl text-white leading-tight mb-6">
          {article.title}
        </h1>
        <p className="font-space text-gray-400 text-lg leading-relaxed border-l-4 border-neon-pink/40 pl-4">
          {article.excerpt}
        </p>
      </section>

      {/* Divider */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-px bg-gradient-to-r from-transparent via-neon-pink/40 to-transparent mb-10" />
      </div>

      {/* Article body — infographic style */}
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {renderContent(article.content)}
      </article>

      {/* Related product CTA */}
      {article.relatedProduct && (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="bg-dark-card border border-neon-pink/20 rounded-2xl p-6 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="font-bungee text-white text-lg">Dress the part 😈</p>
              <p className="font-space text-gray-400 text-sm mt-1">Merch for professional troublemakers.</p>
            </div>
            <Link
              href={article.relatedProduct.href}
              className="px-6 py-3 bg-neon-pink font-bungee text-white text-sm uppercase rounded-lg
                hover:shadow-[0_0_20px_rgba(255,45,120,0.5)] transition-all duration-300 hover:scale-105 whitespace-nowrap"
            >
              {article.relatedProduct.label}
            </Link>
          </div>
        </div>
      )}

      {/* More articles */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <h2 className="font-bungee text-neon-blue text-xl mb-6">More chaos →</h2>
        <div className="flex flex-col gap-4">
          {relatedArticles(article).map(a => (
            <Link
              key={a.slug}
              href={`/blog/${a.slug}`}
              className="group flex items-start gap-4 bg-dark-card border border-dark-border rounded-xl p-4
                hover:border-neon-blue/30 transition-all duration-300"
            >
              <div>
                <p className="font-bungee text-white text-sm group-hover:text-neon-blue transition-colors">{a.title}</p>
                <p className="font-space text-gray-500 text-xs mt-1">{a.excerpt.slice(0, 80)}…</p>
              </div>
            </Link>
          ))}
        </div>
        <Link
          href="/blog"
          className="inline-block mt-6 font-space text-sm text-neon-blue hover:text-neon-pink transition-colors"
        >
          Browse all articles →
        </Link>
      </div>
    </div>
  );
}
