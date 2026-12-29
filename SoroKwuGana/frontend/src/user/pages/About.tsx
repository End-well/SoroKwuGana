import { Link } from 'react-router-dom';
import NewsletterWidget from '../components/ui/NewsletterWidget';
import PageMeta from '../../components/PageMeta';

export default function About() {
  return (
    <div className="max-w-screen-md mx-auto px-4 py-14">
      <PageMeta
        title="About SoroKwuGana"
        description="SoroKwuGana is Nigeria's premier entertainment and lifestyle blog covering Nollywood, Afrobeats, celebrity news, fashion, beauty, health and lifestyle."
        url="/about"
      />

      {/* Structured data — tells Google exactly what this site is */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'SoroKwuGana',
        alternateName: 'SoroKwuGana Blog',
        url: 'https://sorokwugana.com.ng',
        description: 'Nigeria\'s premier entertainment and lifestyle blog. Covering Nollywood movies, Afrobeats music, celebrity news, fashion, beauty, health and lifestyle.',
        inLanguage: 'en-NG',
        publisher: {
          '@type': 'Organization',
          name: 'SoroKwuGana',
          url: 'https://sorokwugana.com.ng',
          logo: { '@type': 'ImageObject', url: 'https://sorokwugana.com.ng/logo-icon.svg' },
          sameAs: [
            'https://x.com/SoroKwuGan1l',
            'https://www.facebook.com/sorokwugana',
            'https://instagram.com/sorokwugana',
            'https://www.linkedin.com/company/sorokwugana',
          ],
          address: { '@type': 'PostalAddress', addressCountry: 'NG', addressRegion: 'Rivers State' },
          founder: { '@type': 'Person', name: 'Orichy', alumniOf: 'Rivers State University' },
        },
        keywords: 'Nigeria entertainment, Nollywood, Afrobeats, Nigerian celebrity news, Lagos lifestyle, Nigerian fashion, Nigerian music',
      })}} />

      {/* Hero */}
      <div className="text-center mb-12">
        <div className="flex justify-center mb-6">
          <img src="/logo-icon.svg" alt="SoroKwuGana" className="w-20 h-20 drop-shadow-xl" />
        </div>
        <h1 className="font-display font-black text-4xl text-gray-900 mb-4">
          About <span className="gradient-text">SoroKwuGana</span>
        </h1>
        <p className="text-lg text-gray-500 leading-relaxed max-w-lg mx-auto">
          Nigeria's freshest digital voice for entertainment, celebrity news, fashion, beauty, and lifestyle.
        </p>
      </div>

      {/* Name breakdown */}
      <div className="bg-gradient-to-br from-[#FFF8F5] to-[#FFF0EA] rounded-3xl p-6 mb-8 border border-orange-100">
        <h2 className="font-black text-gray-900 text-lg mb-4 text-center">The Name: SoroKwuGana</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-orange-200">
                <th className="text-left py-2 px-3 font-black text-gray-500 uppercase tracking-wider text-xs">Part</th>
                <th className="text-left py-2 px-3 font-black text-gray-500 uppercase tracking-wider text-xs">Language</th>
                <th className="text-left py-2 px-3 font-black text-gray-500 uppercase tracking-wider text-xs">Meaning</th>
              </tr>
            </thead>
            <tbody>
              {[
                { part: 'Soro', lang: 'Yoruba', meaning: 'Speak / Talk' },
                { part: 'Kwu',  lang: 'Igbo',   meaning: 'Speak / Talk' },
                { part: 'Gana', lang: 'Hausa',  meaning: 'Meet / Talk / Converse' },
              ].map(r => (
                <tr key={r.part} className="border-b border-orange-100 last:border-0">
                  <td className="py-3 px-3 font-black text-[#E8566A] text-base">{r.part}</td>
                  <td className="py-3 px-3 text-gray-600 font-semibold">{r.lang}</td>
                  <td className="py-3 px-3 text-gray-700">{r.meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-center text-gray-600 font-semibold italic text-sm">
          Together, <span className="text-[#E8566A] not-italic font-black">SoroKwuGana</span> means{' '}
          <em>Speak, Talk, and Converse</em> — a space where voices from different cultures meet, share, and connect.
        </p>
      </div>

      {/* Cards grid */}
      <div className="space-y-5 mb-12">

        {/* Our Story */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-7">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#F9C87A] to-[#E8566A] flex items-center justify-center flex-shrink-0">
              <span className="text-white text-lg">📖</span>
            </div>
            <h2 className="font-black text-xl text-gray-900">Our Story</h2>
          </div>
          <p className="text-gray-600 leading-relaxed">
            Born from a simple belief that Nigerians deserve a media platform that tells their stories with
            authenticity, excitement, and pride, SoroKwuGana covers the full spectrum of Nigerian pop culture:
            Nollywood blockbusters, Afrobeats chart-toppers, celebrity gossip, street fashion, beauty trends,
            travel destinations, and the food that feeds our souls.
          </p>
        </div>

        {/* Our Founder */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-7">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#6C63FF] to-[#FF4D6D] flex items-center justify-center flex-shrink-0">
              <span className="text-white text-lg">✍️</span>
            </div>
            <h2 className="font-black text-xl text-gray-900">Our Founder</h2>
          </div>
          <p className="text-gray-600 leading-relaxed">
            The blog was founded by <strong className="text-gray-900">Orichy</strong>, a final-year Mass
            Communication student at Rivers State University. Passionate about storytelling, culture, and
            meaningful conversations, Orichy created SoroKwuGana as a platform where ideas, stories, and
            perspectives can freely flow across languages and communities.
          </p>
        </div>

        {/* What We Cover */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-7">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#F4886A] to-[#F9C87A] flex items-center justify-center flex-shrink-0">
              <span className="text-white text-lg">📰</span>
            </div>
            <h2 className="font-black text-xl text-gray-900">What We Cover</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              { emoji: '🎬', label: 'Entertainment', desc: 'Movies, TV shows, music, and celebrity news from Nigeria and the diaspora' },
              { emoji: '👗', label: 'Fashion & Beauty', desc: 'Trends, tutorials, and style inspiration rooted in African culture' },
              { emoji: '💪', label: 'Health & Lifestyle', desc: 'Wellness, travel, and food content that speaks to modern Nigerians' },
              { emoji: '⭐', label: 'Reviews', desc: 'Honest, in-depth reviews written by our community' },
            ].map(item => (
              <div key={item.label} className="flex items-start gap-3 bg-gray-50 rounded-2xl p-4">
                <span className="text-2xl flex-shrink-0">{item.emoji}</span>
                <div>
                  <p className="font-bold text-gray-900 text-sm mb-0.5">{item.label}</p>
                  <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Two column: Advertise + Contact */}
        <div className="grid sm:grid-cols-2 gap-5">

          {/* Advertise */}
          <div className="bg-gradient-to-br from-[#1a1040] to-[#2d1b69] rounded-3xl p-7 text-white">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center mb-4">
              <span className="text-lg">📢</span>
            </div>
            <h2 className="font-black text-xl mb-3">Advertise with Us</h2>
            <p className="text-white/70 text-sm leading-relaxed mb-5">
              Reach thousands of engaged Nigerian readers daily. We offer flexible advertising packages for
              businesses of all sizes — from small brands to major corporations.
            </p>
            <Link
              to="/advertise"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#F9C87A] to-[#E8566A] text-white font-bold text-sm px-5 py-2.5 rounded-xl hover:opacity-90 transition-opacity"
            >
              Explore options →
            </Link>
          </div>

          {/* Contact */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-7">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#E8566A] to-[#F9C87A] flex items-center justify-center mb-4">
              <span className="text-white text-lg">✉️</span>
            </div>
            <h2 className="font-black text-xl text-gray-900 mb-3">Contact Us</h2>
            <p className="text-gray-600 text-sm leading-relaxed mb-5">
              Have a story tip, correction, or inquiry? We'd love to hear from you.
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 bg-gray-900 text-white font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-gray-800 transition-colors"
            >
              Get in touch →
            </Link>
          </div>
        </div>
      </div>

      {/* Values strip */}
      <div className="grid sm:grid-cols-3 gap-4 mb-12">
        {[
          { emoji: '🇳🇬', title: 'Nigerian First', desc: 'Stories told from an authentic Nigerian perspective — Yoruba, Igbo, Hausa, and beyond.' },
          { emoji: '⚡', title: 'Always Fresh', desc: 'We update daily with the latest stories, trends, and conversations.' },
          { emoji: '💬', title: 'Community Driven', desc: 'Your voice matters. Comments, reviews, and tips shape our coverage.' },
        ].map(v => (
          <div key={v.title} className="bg-[#FFF8F5] rounded-2xl p-5 text-center border border-orange-100">
            <div className="text-3xl mb-3">{v.emoji}</div>
            <h3 className="font-black text-gray-900 text-sm mb-1">{v.title}</h3>
            <p className="text-xs text-gray-500 leading-relaxed">{v.desc}</p>
          </div>
        ))}
      </div>

      <NewsletterWidget />
    </div>
  );
}
