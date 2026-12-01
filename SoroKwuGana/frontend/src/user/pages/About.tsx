import { Link } from 'react-router-dom';
import NewsletterWidget from '../components/ui/NewsletterWidget';
import PageMeta from '../../components/PageMeta';

export default function About() {
  return (
    <div className="max-w-screen-md mx-auto px-4 py-14">
      <PageMeta
        title="About SoroKwuGana"
        description="SoroKwuGana — Nigeria's freshest digital voice. Speak, Talk, and Converse across cultures."
        url="/about"
      />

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

      {/* Name breakdown table */}
      <div className="bg-gradient-to-br from-[#FFF8F5] to-[#FFF0EA] rounded-3xl p-6 mb-10 border border-orange-100">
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
        <p className="mt-4 text-center text-gray-600 font-semibold italic">
          Together, <span className="text-[#E8566A] not-italic font-black">SoroKwuGana</span> means{' '}
          <em>Speak, Talk, and Converse</em> — a space where voices from different cultures meet, share, and connect.
        </p>
      </div>

      {/* Story */}
      <div className="prose prose-lg max-w-none dark:prose-invert prose-headings:font-black prose-headings:text-gray-900 prose-p:text-gray-600 prose-p:leading-relaxed mb-10">
        <h2>Our Story</h2>
        <p>
          Born from a simple belief that Nigerians deserve a media platform that tells their stories with
          authenticity, excitement, and pride, SoroKwuGana covers the full spectrum of Nigerian pop culture:
          Nollywood blockbusters, Afrobeats chart-toppers, celebrity gossip, street fashion, beauty trends,
          travel destinations, and the food that feeds our souls.
        </p>

        <h2>Our Founder</h2>
        <p>
          The blog was founded by <strong>Orichy</strong>, a final-year Mass Communication student at
          Rivers State University. Passionate about storytelling, culture, and meaningful conversations,
          Orichy created SoroKwuGana as a platform where ideas, stories, and perspectives can freely flow
          across languages and communities.
        </p>

        <h2>What We Cover</h2>
        <ul>
          <li><strong>Entertainment</strong> — Movies, TV shows, music, and celebrity news from Nigeria and the diaspora</li>
          <li><strong>Fashion &amp; Beauty</strong> — Trends, tutorials, and style inspiration rooted in African culture</li>
          <li><strong>Health &amp; Lifestyle</strong> — Wellness, travel, and food content that speaks to modern Nigerians</li>
          <li><strong>Reviews</strong> — Honest, in-depth reviews written by our community</li>
        </ul>

        <h2>Advertise with Us</h2>
        <p>
          Reach thousands of engaged Nigerian readers daily. We offer flexible advertising packages for businesses
          of all sizes — from small brands to major corporations.
        </p>
        <p>
          <Link to="/advertise" className="text-[#E8566A] font-semibold">Explore advertising options →</Link>
        </p>

        <h2>Contact Us</h2>
        <p>
          Have a story tip, correction, or inquiry? We'd love to hear from you.{' '}
          <Link to="/contact" className="text-[#E8566A] font-semibold">Get in touch →</Link>
        </p>
      </div>

      {/* Values */}
      <div className="grid sm:grid-cols-3 gap-5 mb-14 not-prose">
        {[
          { emoji: '🇳🇬', title: 'Nigerian First', desc: 'Stories told from an authentic Nigerian perspective — Yoruba, Igbo, Hausa, and beyond.' },
          { emoji: '⚡', title: 'Always Fresh', desc: 'We update daily with the latest stories, trends, and conversations.' },
          { emoji: '💬', title: 'Community Driven', desc: 'Your voice matters. Comments, reviews, and tips shape our coverage.' },
        ].map(v => (
          <div key={v.title} className="bg-[#FFF8F5] rounded-2xl p-6 text-center border border-orange-100">
            <div className="text-3xl mb-3">{v.emoji}</div>
            <h3 className="font-black text-gray-900 mb-1">{v.title}</h3>
            <p className="text-sm text-gray-500 leading-relaxed">{v.desc}</p>
          </div>
        ))}
      </div>

      <NewsletterWidget />
    </div>
  );
}
