import { Link } from 'react-router-dom';
import NewsletterWidget from '../components/ui/NewsletterWidget';

export default function About() {
  return (
    <div className="max-w-screen-md mx-auto px-4 py-14">

      {/* Hero */}
      <div className="text-center mb-12">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[#6C63FF] to-[#FF4D6D] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-purple-500/30">
          <span className="text-white font-black text-2xl">SK</span>
        </div>
        <h1 className="font-display font-black text-4xl text-gray-900 mb-4">
          About <span className="gradient-text">SoroKwuGana</span>
        </h1>
        <p className="text-lg text-gray-500 leading-relaxed max-w-lg mx-auto">
          Nigeria's freshest digital voice for entertainment, celebrity news, fashion, beauty, and lifestyle.
        </p>
      </div>

      {/* Content */}
      <div className="prose prose-lg max-w-none dark:prose-invert">
        <h2>Our Story</h2>
        <p>
          SoroKwuGana — which loosely translates to "speak your mind" in Igbo — was born from a simple belief:
          Nigerians deserve a media platform that tells their stories with authenticity, excitement, and pride.
        </p>
        <p>
          We cover the full spectrum of Nigerian pop culture: Nollywood blockbusters, Afrobeats chart-toppers,
          celebrity gossip, street fashion, beauty trends, travel destinations, and the food that feeds our souls.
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
          <Link to="/advertise" className="text-[#6C63FF] font-semibold">Explore advertising options →</Link>
        </p>

        <h2>Contact Us</h2>
        <p>
          Have a story tip, correction, or inquiry? We'd love to hear from you.{' '}
          <Link to="/contact" className="text-[#6C63FF] font-semibold">Get in touch →</Link>
        </p>
      </div>

      {/* Team / values strip */}
      <div className="grid sm:grid-cols-3 gap-5 mt-12 not-prose">
        {[
          { emoji: '🇳🇬', title: 'Nigerian First', desc: 'Stories told from an authentic Nigerian perspective.' },
          { emoji: '⚡', title: 'Always Fresh', desc: 'We update daily with the latest stories and trends.' },
          { emoji: '💬', title: 'Community Driven', desc: 'Your comments and reviews shape our coverage.' },
        ].map(v => (
          <div key={v.title} className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6 text-center">
            <div className="text-3xl mb-3">{v.emoji}</div>
            <h3 className="font-black text-gray-900 dark:text-white mb-1">{v.title}</h3>
            <p className="text-sm text-gray-500">{v.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-14">
        <NewsletterWidget />
      </div>
    </div>
  );
}
