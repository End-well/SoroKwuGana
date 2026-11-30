import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/database.js';
import { User } from './models/User.js';
import { Category } from './models/Category.js';
import { Post } from './models/Post.js';

function slug(title: string) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

async function main() {
  await connectDB();
  console.log('🌱 Seeding database...');

  // ── Admin user ──────────────────────────────────────────────────────────────
  const email    = process.env.ADMIN_EMAIL    ?? 'sorokwugana@gmail.com';
  const password = process.env.ADMIN_PASSWORD ?? 'SoroAdmin@2026!';
  const hashed   = await bcrypt.hash(password, 12);

  const admin = await User.findOneAndUpdate(
    { email },
    { $set: { name: 'SoroKwuGana Admin', email, password: hashed, role: 'SUPER_ADMIN' } },
    { upsert: true, new: true }
  );
  console.log(`✅ Admin user: ${email}`);

  // ── Categories ──────────────────────────────────────────────────────────────
  const categoryDefs = [
    { name: 'Movies',    slug: 'movies',    parent: 'entertainment', icon: '🎬' },
    { name: 'TV Shows',  slug: 'tv-shows',  parent: 'entertainment', icon: '📺' },
    { name: 'Music',     slug: 'music',     parent: 'entertainment', icon: '🎵' },
    { name: 'Celebrity', slug: 'celebrity', parent: 'entertainment', icon: '⭐' },
    { name: 'Fashion',   slug: 'fashion',   parent: 'lifestyle',     icon: '👗' },
    { name: 'Beauty',    slug: 'beauty',    parent: 'lifestyle',     icon: '💄' },
    { name: 'Health',    slug: 'health',    parent: 'lifestyle',     icon: '💪' },
    { name: 'Travel',    slug: 'travel',    parent: 'lifestyle',     icon: '✈️' },
    { name: 'Food',      slug: 'food',      parent: 'lifestyle',     icon: '🍲' },
  ];

  const catMap: Record<string, string> = {};
  for (const cat of categoryDefs) {
    const c = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $set: cat },
      { upsert: true, new: true }
    );
    catMap[cat.slug] = c!._id.toString();
  }
  console.log(`✅ ${categoryDefs.length} categories seeded`);

  // ── Posts ───────────────────────────────────────────────────────────────────
  const COVER = {
    movies:    'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800&q=80',
    'tv-shows':'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=800&q=80',
    music:     'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&q=80',
    celebrity: 'https://images.unsplash.com/photo-1603739903239-8b6e64c3b185?w=800&q=80',
    fashion:   'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
    beauty:    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&q=80',
    health:    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80',
    travel:    'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80',
    food:      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80',
  };

  const posts = [
    // ── MOVIES ────────────────────────────────────────────────────────────────
    {
      category: 'movies',
      title: 'Funke Akindele\'s "A Tribe Called Judah" Breaks Nollywood Box Office Records',
      excerpt: 'The blockbuster crime comedy has grossed over ₦1 billion at the Nigerian box office, cementing Funke Akindele\'s status as the queen of Nollywood.',
      content: `<p>Funke Akindele's latest directorial masterpiece, <strong>"A Tribe Called Judah"</strong>, has officially crossed the ₦1 billion mark at the Nigerian box office, making history as one of the highest-grossing Nollywood films of all time.</p>
<p>The ensemble crime comedy, which features an all-female lead cast, tells the story of a mother and her four sons navigating life in the streets of Lagos. The film's authentic portrayal of Lagos street life, combined with sharp writing and standout performances, struck a deep chord with Nigerian audiences.</p>
<h2>Record-Breaking Numbers</h2>
<p>Within its first weekend, the film pulled in over ₦200 million — a new record for opening weekend performance. By week three, the cumulative total had surpassed ₦1 billion, joining an exclusive club of Nigerian films to achieve that milestone.</p>
<p>"I made this film for Nigerians, about Nigerians," Akindele said at a press conference. "To see this response is overwhelming and deeply humbling."</p>
<h2>What Critics Are Saying</h2>
<p>Film critics across Africa have praised the movie's sharp script, authentic Lagos setting, and the powerhouse performances from its cast. The film is already being tipped for multiple Africa Movie Academy Awards nominations.</p>
<p>If you haven't seen it yet, clear your schedule this weekend — this is Nollywood at its absolute finest.</p>`,
      tags: ['nollywood', 'funke-akindele', 'box-office', 'movies'],
      views: 4821,
    },
    {
      category: 'movies',
      title: 'Top 10 Nollywood Movies You Must Watch This December',
      excerpt: 'From action-packed thrillers to heartwarming comedies, Nollywood is serving nothing but heat this festive season.',
      content: `<p>December is always a great month for Nollywood, and 2026 is no exception. The cinemas are packed with incredible Nigerian films competing for your holiday attention. Here are the top 10 you absolutely cannot miss.</p>
<h2>1. The Wedding Party Returns</h2>
<p>The beloved franchise is back with a third instalment, and from the trailers alone, it promises to be the most dramatic wedding yet.</p>
<h2>2. Lagos After Midnight</h2>
<p>A gritty crime thriller set in the heart of Lagos Island. Think money, betrayal, and jaw-dropping plot twists.</p>
<h2>3. Mama's Kitchen</h2>
<p>A warm, funny family drama about three siblings who return home to run their late mother's restaurant — and rediscover what family really means.</p>
<p>These films represent the very best of what Nollywood has to offer — diverse stories, world-class production, and unmistakably Nigerian soul.</p>`,
      tags: ['nollywood', 'movies', 'december', 'must-watch'],
      views: 3102,
    },
    {
      category: 'movies',
      title: 'RMD at 65: How Richard Mofe-Damijo Became Nollywood\'s Greatest Leading Man',
      excerpt: 'As Nigeria\'s most celebrated actor turns 65, we look back at a career that defined an entire generation of African cinema.',
      content: `<p>Richard Mofe-Damijo — better known as RMD — turned 65 this year, and the entire entertainment industry came out to celebrate a man who has given decades of exceptional performances to Nigerian cinema and television.</p>
<p>From his early days on the TV series <em>Ripples</em> to his commanding presence in modern Nollywood blockbusters, RMD has remained a constant, evolving force in African storytelling.</p>
<h2>Career Highlights</h2>
<p>His role in <em>Lekki Wives</em> earned him a Best Actor Award. His turn in <em>The Governor</em> showed a political depth few Nigerian actors can match. And his recent streaming appearances have introduced him to a whole new generation of fans.</p>
<p>"Age is just a number," RMD told SoroKwuGana in a recent interview. "As long as there are good stories to tell, I'll be there to tell them."</p>`,
      tags: ['rmd', 'richard-mofe-damijo', 'nollywood', 'legend'],
      views: 2890,
    },
    {
      category: 'movies',
      title: 'Netflix Africa\'s Most-Watched Nigerian Films of 2026 Revealed',
      excerpt: 'Netflix has released its annual data showing which Nigerian titles dominated African and global streaming charts this year.',
      content: `<p>Netflix Africa has dropped its annual viewing report, and Nigerian content continues to dominate the continent's streaming landscape in a massive way.</p>
<p>According to the data, Nigerian films and series accounted for <strong>43% of all African content views</strong> on the platform in 2026 — a 12% increase from the previous year.</p>
<h2>Top 5 Nigerian Netflix Films of 2026</h2>
<ol>
<li><strong>Breath of Life</strong> — A supernatural thriller that broke African viewing records in its first week</li>
<li><strong>The Lagos Protocol</strong> — A spy action film co-produced with a UK studio</li>
<li><strong>Omo Ghetto: The Saga Part 2</strong> — Funke Akindele delivers again</li>
<li><strong>Rattlesnake Reloaded</strong> — The reboot nobody expected but everyone loved</li>
<li><strong>Sugar Rush 2</strong> — The comedic heist sequel that had everyone talking</li>
</ol>
<p>The numbers confirm what we already knew: Nigerian storytelling is a global force, and it's only getting stronger.</p>`,
      tags: ['netflix', 'nollywood', 'streaming', '2026'],
      views: 5634,
    },

    // ── TV SHOWS ───────────────────────────────────────────────────────────────
    {
      category: 'tv-shows',
      title: 'BBNaija All Stars: The Most Dramatic Season Yet Comes to a Stunning End',
      excerpt: 'The BBNaija All Stars season delivered its most shocking finale ever, with a winner nobody saw coming and moments that will be talked about for years.',
      content: `<p>Big Brother Naija All Stars has wrapped up its most explosive season to date, and the Nigerian internet is still processing everything that happened in that house over the past 10 weeks.</p>
<p>From unexpected alliances to shocking evictions and jaw-dropping confrontations, this season had it all. The finale drew record viewership, with an estimated <strong>12 million viewers</strong> tuning in across Africa.</p>
<h2>The Winner</h2>
<p>In a shocking twist, fan favourite Phyna came in second place, with the relatively quiet but strategically brilliant Kelvin walking away with the ₦120 million grand prize — the largest in BBNaija history.</p>
<h2>Most Memorable Moments</h2>
<ul>
<li>The week 4 blow-up between Mercy and Tacha that broke the internet</li>
<li>Cross's unexpected immunity win that saved his game entirely</li>
<li>The surprise eviction of early favourite Laycon in week 6</li>
</ul>
<p>Already, fans are calling for another All Stars season. MultiChoice hasn't confirmed anything yet — but given the ratings, it would be madness not to.</p>`,
      tags: ['bbnai​ja', 'reality-tv', 'multichoice', 'nigeria'],
      views: 8923,
    },
    {
      category: 'tv-shows',
      title: 'Review: "Shanty Town" Season 2 Is Everything You Hoped For and More',
      excerpt: 'Netflix\'s hit Nigerian crime drama returns with a darker, more complex second season that cements it as Africa\'s best streaming series.',
      content: `<p>When <em>Shanty Town</em> debuted on Netflix in 2023, it instantly became one of the most talked-about African series on the platform. Season 2 arrives with enormous expectations — and somehow, it exceeds every single one of them.</p>
<p>Set once again in the gritty streets of Lagos, the new season picks up immediately where the first left off, diving deeper into the web of crime, corruption, and survival that defines life in the margins of Nigeria's megacity.</p>
<h2>What Works</h2>
<p>The writing is sharper. The performances — particularly from Ini Dima-Okojie — are career-best. And the production design has taken a noticeable step up, giving the shantytown setting a cinematic richness that rivals international productions.</p>
<h2>Verdict</h2>
<p><strong>9/10.</strong> Drop everything and watch it this weekend. Season 2 of Shanty Town is the best African television series of 2026, full stop.</p>`,
      tags: ['shanty-town', 'netflix', 'nigerian-series', 'review'],
      views: 4211,
    },
    {
      category: 'tv-shows',
      title: 'The Return of "Tinsel": Why Nigeria\'s Longest-Running Soap Opera Still Reigns',
      excerpt: 'After 18 years on air, Tinsel continues to captivate audiences across Africa. We explore why the show remains essential Nigerian television.',
      content: `<p>Eighteen years. Over 1,800 episodes. Countless iconic characters, scandalous storylines, and cultural moments. <strong>Tinsel</strong> — Nigeria's longest-running prime-time drama series — shows absolutely no signs of slowing down.</p>
<p>The show, which airs on Africa Magic Showcase, has been a constant in Nigerian living rooms since 2008. It launched the careers of some of Nollywood's biggest stars and continues to introduce fresh talent with every new season.</p>
<h2>Why Tinsel Endures</h2>
<p>The secret to Tinsel's longevity is its ability to evolve. The show has tackled issues from domestic violence and mental health to corporate fraud and political corruption — always through the lens of its beloved Reel Studios universe.</p>
<p>"Tinsel is a cultural institution," veteran entertainment critic Adaeze Okafor told us. "It's the Nigerian equivalent of Coronation Street — it's part of our national fabric."</p>`,
      tags: ['tinsel', 'africa-magic', 'nigerian-tv', 'soap-opera'],
      views: 2156,
    },
    {
      category: 'tv-shows',
      title: '5 Nigerian Series on Prime Video You Need to Binge This Weekend',
      excerpt: 'Amazon Prime Video\'s Nigerian library has exploded in 2026. Here are the five shows you should start watching right now.',
      content: `<p>Amazon Prime Video has quietly built one of the strongest Nigerian content libraries of any streaming platform, and 2026 saw a massive expansion of homegrown Nigerian series. If you haven't explored it yet, here are five shows to start with immediately.</p>
<h2>1. The Juju King</h2>
<p>A supernatural thriller set in Benin City about a young heir forced to confront his family's dark mystical legacy. Chilling, beautifully shot, and deeply rooted in Edo culture.</p>
<h2>2. Lagos Millionaires Club</h2>
<p>Think Succession, but set in Lagos. A war for control of a media empire tears a wealthy family apart. Addictive viewing from start to finish.</p>
<h2>3. Abuja After Dark</h2>
<p>A political thriller that pulls back the curtain on power, sex, and secrets in Nigeria's capital. Brave, provocative, and impossible to stop watching.</p>
<p>Start with The Juju King — you won't regret it.</p>`,
      tags: ['prime-video', 'nigerian-series', 'streaming', 'binge-watch'],
      views: 3788,
    },

    // ── MUSIC ──────────────────────────────────────────────────────────────────
    {
      category: 'music',
      title: 'Burna Boy\'s New Album "No Sign of Weakness" Debuts at #1 Globally',
      excerpt: 'The African Giant has done it again. His seventh studio album entered the Billboard World Albums chart at number one, with three tracks simultaneously in the global top 50.',
      content: `<p>Burna Boy continues his remarkable run as Africa's biggest global music export. His seventh studio album, <strong>"No Sign of Weakness"</strong>, debuted at number one on the Billboard World Albums chart this week, further cementing his status as the African Giant.</p>
<p>The 16-track project is his most sonically diverse yet, blending Afrobeats with reggae, R&B, and even elements of jazz. Collaborations with Rihanna, Wizkid, and Jorja Smith have set social media ablaze since the album dropped at midnight.</p>
<h2>Standout Tracks</h2>
<ul>
<li><strong>"Lion's Den"</strong> — A powerful opener that sets the tone for the whole album</li>
<li><strong>"Lagos Calling" (feat. Wizkid)</strong> — Already the most-streamed track, with 8 million streams in 24 hours</li>
<li><strong>"Soft Life" (feat. Rihanna)</strong> — The internet is not okay after this collab dropped</li>
</ul>
<h2>Critical Reception</h2>
<p>Rolling Stone gave it 4.5 stars, calling it "a masterclass in Afrofusion." The Guardian described it as "the most important African album of the decade."</p>
<p>Burna Boy is not just making music — he's making history.</p>`,
      tags: ['burna-boy', 'afrobeats', 'album', 'billboard'],
      views: 12405,
    },
    {
      category: 'music',
      title: 'Davido\'s "Timeless Tour" Sells Out Madison Square Garden in 4 Minutes',
      excerpt: 'OBO has done it again. The Nigerian superstar\'s Madison Square Garden date sold out in record time, making history for African live music.',
      content: `<p>Davido's "Timeless World Tour" continues to shatter records. The Nigerian superstar's Madison Square Garden date — a 20,789-capacity venue — sold out in a staggering <strong>four minutes</strong> after tickets went on sale, Ticketmaster confirmed.</p>
<p>The achievement makes Davido one of the fastest-selling African artists in MSG history, joining a list that includes only a handful of international acts.</p>
<p>"New York, we are coming for you!" Davido posted on Instagram, alongside a video of himself and his crew celebrating. The post garnered 2 million likes within an hour.</p>
<h2>The Tour Dates</h2>
<p>The Timeless Tour spans 45 cities across North America, Europe, and Africa, with the Lagos homecoming show at Teslim Balogun Stadium expected to draw over 60,000 fans.</p>
<p>Ticket resale prices for the MSG date are already reaching $800 on secondary markets — a testament to the insatiable global demand for Afrobeats.</p>`,
      tags: ['davido', 'afrobeats', 'tour', 'madison-square-garden'],
      views: 9876,
    },
    {
      category: 'music',
      title: 'Tems Wins Her Second Grammy: "I\'m Just Getting Started"',
      excerpt: 'Nigerian singer Tems took home the Grammy for Best R&B Performance, making her the most awarded African female artist in Grammy history.',
      content: `<p>Tems has done the impossible — again. The Nigerian songstress walked away from the 2026 Grammy Awards with the <strong>Best R&B Performance</strong> award, her second Grammy win, making her the most decorated African female artist in Grammy history.</p>
<p>Accepting the award in a stunning custom Ankara-inspired gown, Tems delivered what many are calling the speech of the night: "This is for every African girl who was told her voice was too different, too big, too strange. Keep going. The world will catch up."</p>
<h2>Her Winning Track</h2>
<p>The winning entry, "Broken Clocks," from her critically acclaimed second album <em>Born to Be</em>, has been a streaming juggernaut since its release, amassing over 500 million Spotify streams.</p>
<p>With two Grammys at 28, Tems is just getting started — and the world knows it.</p>`,
      tags: ['tems', 'grammy', 'afrobeats', 'nigerian-music'],
      views: 15230,
    },
    {
      category: 'music',
      title: 'The Rise of Afropop: How Nigerian Music Conquered the World in 2026',
      excerpt: 'From Grammy stages to global playlists, Nigerian music\'s takeover of the world in 2026 is complete. Here\'s how it happened.',
      content: `<p>If 2020 was the year the world started paying attention to Afrobeats, 2026 is the year it became undeniably, irrefutably, the world's favourite genre. Nigerian artists now dominate global charts in a way that would have seemed impossible a decade ago.</p>
<h2>The Numbers</h2>
<p>According to Spotify's 2026 Wrapped data, <strong>Afrobeats was the fastest-growing music genre globally</strong> for the fourth consecutive year. Nigerian artists collectively amassed over 50 billion streams on the platform alone.</p>
<h2>The Key Players</h2>
<p>Burna Boy, Davido, Wizkid, and Tems continue to lead the charge internationally. But the new generation — Rema, Asake, Ayra Starr, and Ruger — have expanded the movement in directions nobody anticipated.</p>
<p>Rema's "Calm Down" became the longest-charting African song in Billboard history. Asake's "Mr. Money" soundtracked half the world's summer playlists. The movement is real, it's massive, and it's Nigerian.</p>`,
      tags: ['afrobeats', 'nigerian-music', '2026', 'global'],
      views: 7342,
    },

    // ── CELEBRITY ─────────────────────────────────────────────────────────────
    {
      category: 'celebrity',
      title: 'Tiwa Savage and Her Mystery Man: Everything We Know So Far',
      excerpt: 'Photos of Nigeria\'s most eligible celebrity with a mystery companion have broken the internet. Here\'s what sources close to the star are saying.',
      content: `<p>Tiwa Savage — Nigeria's undisputed Queen of Afropop — has sent the internet into full meltdown mode after paparazzi photos surfaced showing her in Paris with a tall, handsome, and very much unidentified companion.</p>
<p>The photos, which show the pair at a rooftop restaurant in the Marais district, have been shared over 2 million times across platforms since they emerged yesterday evening.</p>
<h2>What We Know</h2>
<p>Sources close to Tiwa tell SoroKwuGana that she is "very happy" and has been in this situation for "a few months." The mystery man is reportedly a British-Nigerian businessman based between Lagos and London.</p>
<p>Tiwa herself has not commented publicly, though she did post a cryptic Paris sunset photo on her Instagram stories with the caption "life is beautiful" — which the internet immediately took as confirmation of everything.</p>
<p>We'll be watching this space very closely. 👀</p>`,
      tags: ['tiwa-savage', 'celebrity', 'gossip', 'relationships'],
      views: 18920,
    },
    {
      category: 'celebrity',
      title: 'Eniola Badmus Opens Up About Her 30kg Weight Loss Journey',
      excerpt: 'The beloved actress and media personality gets candid about how she lost 30kg, the struggles she faced, and the mindset shift that changed everything.',
      content: `<p>Eniola Badmus has always been one of Nigerian entertainment's most beloved personalities — but her stunning physical transformation over the past year has made her an inspiration to millions across the continent.</p>
<p>In an exclusive interview with SoroKwuGana, the actress opened up about her 30kg weight loss journey — a process she describes as "the hardest and most rewarding thing I've ever done."</p>
<h2>The Turning Point</h2>
<p>"I looked at some photos from a movie set and I didn't recognise myself," she told us. "Not because of how I looked — but because I could see that I wasn't happy in my eyes. That was the moment I decided to make a change."</p>
<h2>The Method</h2>
<p>Eniola credits a combination of consistent exercise, working with a nutritionist to overhaul her diet, and — crucially — therapy to address her relationship with food and self-image. "You can't fix the outside without fixing the inside," she said.</p>
<p>Her transformation has sparked a national conversation about body image, health, and self-love in Nigeria. And Eniola wouldn't have it any other way.</p>`,
      tags: ['eniola-badmus', 'weight-loss', 'celebrity', 'health'],
      views: 11456,
    },
    {
      category: 'celebrity',
      title: 'The Celebrity Weddings of 2026: Nigeria\'s Most Glamorous Unions This Year',
      excerpt: 'From traditional ceremonies in Calabar to lavish receptions in Dubai, 2026 delivered some of the most beautiful celebrity weddings Nigeria has ever seen.',
      content: `<p>2026 was the year of love — at least in Nigerian celebrity circles. From surprise engagements to elaborate multi-day celebrations, the year delivered a string of glamorous weddings that had the entire country glued to their screens.</p>
<h2>The Big 5 Celebrity Weddings of 2026</h2>
<h3>1. Nkechi Blessing & Xxxx — Lagos Traditional + White Wedding</h3>
<p>Three days of celebrations, two custom outfits, and one very emotional exchange of vows. The internet cried happy tears.</p>
<h3>2. Tobi Bakre & His Queen — Destination Wedding in Santorini</h3>
<p>The BBNaija alumni took their love all the way to Greece for a sunset ceremony that looked like it belonged on a movie screen.</p>
<h3>3. The Obi-Uchendu Family Wedding</h3>
<p>Victor Obi-Uchendu's traditional Igbo wedding in Enugu was a masterclass in cultural elegance that trended for three consecutive days.</p>
<p>Love is truly in the air in Naija — and we are absolutely here for it. 💍</p>`,
      tags: ['celebrity-weddings', '2026', 'nigerian-celebrities', 'love'],
      views: 8734,
    },
    {
      category: 'celebrity',
      title: 'Don Jazzy at 40: The Man Who Built Mavin Records Into Africa\'s Biggest Label',
      excerpt: 'As the legendary producer turns 40, we celebrate the visionary who discovered Tiwa Savage, Rema, Ayra Starr and built Nigeria\'s most powerful music empire.',
      content: `<p>Michael Collins Ajereh — better known as Don Jazzy — turned 40 this year. And in those four decades, he has fundamentally changed the shape of African music more than perhaps any other single person.</p>
<p>The man who co-founded Mo'Hits Records, launched Mavin Records, and produced some of the most iconic tracks in Nigerian music history, is celebrating his milestone birthday with a string of new signings, a documentary, and a concert at Eko Hotel that sold out in hours.</p>
<h2>The Mavin Empire</h2>
<p>Under Don Jazzy's leadership, Mavin Records has produced Tiwa Savage, D'banj, Dr SID, Reekado Banks, Di'ja, Korede Bello, Rema, Johnny Drille, and Ayra Starr — arguably the most impressive artist roster in African music history.</p>
<p>"I don't see myself as a businessman," Don Jazzy told us. "I see myself as someone who loves music and loves people. The business is just what happens when you do those two things well."</p>
<p>Happy birthday, Don Jazzy. Nigeria — and the world — is better for you. 🎂</p>`,
      tags: ['don-jazzy', 'mavin-records', 'afrobeats', 'producer'],
      views: 6823,
    },

    // ── FASHION ───────────────────────────────────────────────────────────────
    {
      category: 'fashion',
      title: 'Nigerian Designers Dominate Paris Fashion Week 2026',
      excerpt: 'For the first time in history, three Nigerian designers showed at Paris Fashion Week — and they stole the entire show.',
      content: `<p>It was a historic week for African fashion. For the first time ever, three Nigerian designers — Lisa Folawiyo, Kenneth Ize, and Maki Oh — presented full collections at Paris Fashion Week, and the fashion world has not been able to stop talking about it since.</p>
<p>Folawiyo's collection was a dazzling exploration of Ankara print reimagined through a haute couture lens. Kenneth Ize's show celebrated traditional Nigerian weaving techniques in fluid, modern silhouettes. And Maki Oh delivered what Vogue called "the most emotionally resonant show of the week."</p>
<h2>The Global Reaction</h2>
<p>Beyoncé was spotted in the front row of the Kenneth Ize show. Rihanna posted about Maki Oh on her Instagram stories. The global fashion press declared the week "Africa's Paris Fashion Week moment."</p>
<p>This is more than a fashion story — it's a cultural watershed moment for Africa on the global stage.</p>`,
      tags: ['nigerian-fashion', 'paris-fashion-week', 'african-design', 'kenneth-ize'],
      views: 5912,
    },
    {
      category: 'fashion',
      title: 'Ankara in 2026: How Nigeria\'s Favourite Fabric Became the World\'s Must-Have',
      excerpt: 'From Lagos markets to Zara windows, Ankara print has gone completely global. Here\'s the story of Africa\'s fabric conquering the world.',
      content: `<p>Walk into any major fashion retailer in London, New York, or Paris right now and you'll see it: Ankara print. The vibrant, wax-resist fabric that has been a cornerstone of West African fashion for generations has officially crossed over into the global mainstream.</p>
<p>Zara, H&M, and even luxury brands like Valentino have incorporated Ankara-inspired prints into their 2026 collections — a development that has sparked both celebration and important conversations about attribution, cultural credit, and benefit-sharing with African designers.</p>
<h2>The Lagos Perspective</h2>
<p>"We've been wearing Ankara beautifully for decades," Lagos-based fashion designer Adaeze Nwosu told SoroKwuGana. "It's exciting that the world is finally catching on. But the story of this fabric must always trace back to West Africa."</p>
<p>The Ankara wave is real — and its origins are proudly Nigerian.</p>`,
      tags: ['ankara', 'nigerian-fashion', 'african-print', 'global-fashion'],
      views: 4287,
    },
    {
      category: 'fashion',
      title: 'Street Style Roundup: The Best Outfits From Lagos Fashion Week 2026',
      excerpt: 'From the runways to the streets outside, Lagos Fashion Week 2026 delivered some of the most stunning fashion moments Nigeria has ever seen.',
      content: `<p>Lagos Fashion Week 2026 did not come to play. The annual showcase of Nigerian design talent drew the city's most stylish people — and the streets outside the venues were just as much a runway as the official shows inside.</p>
<h2>The Looks That Stopped Us in Our Tracks</h2>
<p><strong>Best Monochrome:</strong> A head-to-toe cobalt blue look with hand-embroidered aso-oke details that made every camera in the vicinity turn its way.</p>
<p><strong>Best Traditional Fusion:</strong> A stunning combination of Yoruba agbada silhouette with contemporary tailoring that proves Nigerian fashion doesn't have to choose between heritage and modernity.</p>
<p><strong>Best Accessories:</strong> Handcrafted Fulani-inspired jewellery worn with a sleek modern co-ord set — the perfect blend of cultures.</p>
<p>Lagos Fashion Week continues to prove that the most exciting fashion on earth is happening right here at home.</p>`,
      tags: ['lagos-fashion-week', 'street-style', 'nigerian-fashion', '2026'],
      views: 3654,
    },
    {
      category: 'fashion',
      title: 'The Agbada Renaissance: How Nigeria\'s Most Iconic Garment Is Having Its Moment',
      excerpt: 'From wedding venues to international red carpets, the agbada is back and it\'s more fashionable than ever. We explore the garment\'s remarkable revival.',
      content: `<p>Few garments in the world carry the visual weight, cultural significance, and sheer sartorial power of the Nigerian agbada. And in 2026, this magnificent flowing robe is having the most spectacular fashion renaissance anyone could have predicted.</p>
<p>Contemporary Nigerian designers have taken the agbada's traditional form and pushed it into the future — experimenting with unconventional fabrics, asymmetric cuts, and unexpected colour combinations while maintaining the garment's essential dignity and grandeur.</p>
<h2>On the International Stage</h2>
<p>Actor Osas Ighodaro wore a custom agbada to the BET Awards and the resulting photos went viral globally. Nigerian singer Kizz Daniel has been photographed in designer agbada on three continents this year. Even international celebrities are requesting custom pieces.</p>
<p>The agbada was always royalty. The world is simply finally acknowledging what Nigerians have known forever.</p>`,
      tags: ['agbada', 'nigerian-fashion', 'traditional-wear', 'fashion-revival'],
      views: 4120,
    },

    // ── BEAUTY ────────────────────────────────────────────────────────────────
    {
      category: 'beauty',
      title: 'The Ultimate Nigerian Skincare Routine for Melanin-Rich Skin',
      excerpt: 'Your definitive guide to building a skincare routine that works for Nigerian skin tones — from cleansing to sun protection, we cover everything.',
      content: `<p>Nigerian skin is gorgeous, complex, and deserves a skincare routine built specifically for it. For too long, the global beauty industry has pushed products formulated primarily for lighter skin tones. That era is over. Here is your complete guide to a skincare routine that actually works for melanin-rich Nigerian skin.</p>
<h2>Step 1: Cleanse (Morning & Night)</h2>
<p>Use a gentle, sulphate-free cleanser. Avoid anything with harsh alcohol or strong fragrances — they strip your skin's natural moisture barrier. Try the CeraVe Hydrating Cleanser or, locally, the Skin Republic African Soap Cleanser.</p>
<h2>Step 2: Tone</h2>
<p>A hydrating toner with niacinamide is gold for Nigerian skin. It evens out hyperpigmentation (a common concern) and preps your skin to absorb subsequent products better.</p>
<h2>Step 3: Treat</h2>
<p>Vitamin C serum in the morning for brightness and hyperpigmentation. Retinol at night (start slow — twice a week) for skin renewal. These two ingredients will transform your skin in 8 weeks if used consistently.</p>
<h2>Step 4: Moisturise</h2>
<p>Never skip this. Shea butter-based moisturisers are your best friend — they're deeply nourishing and are literally from our own soil.</p>
<h2>Step 5: SPF (Non-Negotiable)</h2>
<p>Yes, Black skin still needs SPF. Sun damage causes hyperpigmentation, uneven skin tone, and premature ageing. Use SPF 30 minimum every single day.</p>`,
      tags: ['skincare', 'melanin', 'nigerian-beauty', 'routine'],
      views: 9823,
    },
    {
      category: 'beauty',
      title: 'Natural Hair Revolution: The Nigerian Women Reclaiming Their Coils',
      excerpt: 'More Nigerian women than ever are going natural, and a thriving homegrown hair care industry has sprung up to meet them. We explore the movement.',
      content: `<p>Something beautiful is happening in Nigeria. After decades in which relaxed and chemically processed hair was seen as the professional standard, an unstoppable natural hair movement is sweeping the country — and it's changing everything from beauty shelves to boardrooms.</p>
<p>The movement, amplified by social media and driven by a younger generation of Nigerian women who have grown up seeing natural African hair celebrated globally, has created a booming homegrown hair care industry estimated to be worth over ₦50 billion annually.</p>
<h2>The Businesses Leading the Way</h2>
<p>Brands like <strong>BAKA Natural</strong>, <strong>CurlyPop</strong>, and <strong>TressAfrica</strong> have become household names among natural hair enthusiasts, offering products specifically formulated for the texture, density, and moisture needs of West African hair.</p>
<p>"I went natural three years ago and it changed my relationship with myself," Lagos marketing executive Chidinma Obi told us. "My hair is part of my identity and I'm proud of it now in a way I never was before."</p>`,
      tags: ['natural-hair', 'nigerian-beauty', 'hair-care', 'self-love'],
      views: 7234,
    },
    {
      category: 'beauty',
      title: '10 Nigerian Beauty Brands You Should Know About in 2026',
      excerpt: 'From skincare to cosmetics to haircare, these homegrown Nigerian brands are creating world-class products for African skin. Support local — these are the ones to watch.',
      content: `<p>The Nigerian beauty industry is absolutely booming, and homegrown brands are producing products that rival — and often surpass — their international counterparts. Here are 10 Nigerian beauty brands that deserve a place in your routine.</p>
<h2>1. House of Tara</h2>
<p>Nigeria's most established cosmetics brand has been perfecting shades for African skin tones since 1998. Their foundation range alone is worth the investment.</p>
<h2>2. Zaron Cosmetics</h2>
<p>Bold, affordable, and built for Nigerian skin. Their lip products especially are outstanding.</p>
<h2>3. Skin Republic Nigeria</h2>
<p>A skincare brand that has cracked the formula for products that genuinely work on darker skin tones. Their brightening serum is a cult product.</p>
<h2>4. Neon & Co</h2>
<p>Sustainable, cruelty-free, and formulated with natural African ingredients. A brand doing everything right.</p>
<p>Shopping Nigerian beauty brands isn't just good for your skin — it's good for our economy. These brands deserve your patronage.</p>`,
      tags: ['nigerian-beauty-brands', 'makeup', 'skincare', 'support-local'],
      views: 5678,
    },
    {
      category: 'beauty',
      title: 'Glow Up: The 7 Ingredients That Every Nigerian Woman Should Have In Her Skincare',
      excerpt: 'From shea butter to turmeric, these powerful ingredients have been part of African beauty traditions for centuries — and science is now proving why they work.',
      content: `<p>Nigerian women have known the secrets to beautiful, glowing skin for generations. Long before K-beauty and clean beauty became global trends, West African women were using plant-based, natural ingredients that modern dermatology is now confirming are genuinely powerful. Here are the 7 must-have ingredients.</p>
<h2>1. Shea Butter</h2>
<p>The ultimate moisturiser. Rich in vitamins A, E, and F, and deeply nourishing. Cold-pressed, unrefined shea butter is the gold standard.</p>
<h2>2. Black Soap</h2>
<p>West African black soap (ose dudu) is a genuinely remarkable cleansing ingredient. Anti-bacterial, gentle, and effective for acne-prone skin.</p>
<h2>3. Turmeric</h2>
<p>A powerful anti-inflammatory and brightening agent. Perfect for evening skin tone and reducing hyperpigmentation.</p>
<h2>4. Moringa Oil</h2>
<p>Called "miracle tree oil" for a reason. Lightweight, non-comedogenic, and packed with antioxidants.</p>
<h2>5. Niacinamide</h2>
<p>Scientifically proven to reduce dark spots and improve skin texture. A must for dealing with post-acne hyperpigmentation.</p>
<p>Your glow up is in these bottles. Start with shea butter and black soap — your skin will thank you immediately.</p>`,
      tags: ['skincare-ingredients', 'shea-butter', 'nigerian-beauty', 'glow'],
      views: 8912,
    },

    // ── HEALTH ────────────────────────────────────────────────────────────────
    {
      category: 'health',
      title: 'Mental Health in Nigeria: Breaking the Silence in 2026',
      excerpt: 'Attitudes towards mental health in Nigeria are changing rapidly. We explore the movement of young Nigerians who are leading a mental health revolution.',
      content: `<p>For too long, mental health was a taboo subject in Nigerian culture — dismissed as "oyinbo sickness," attributed to spiritual causes, or simply never spoken about. That silence is finally being broken, and the people doing the breaking are predominantly young Nigerians who refuse to suffer in quiet.</p>
<p>A 2026 survey by the Nigeria Mental Health Foundation found that awareness and acceptance of mental health conditions has increased by 34% among Nigerians aged 18-35 compared to 2020 — a remarkable shift driven largely by social media conversations and celebrity advocacy.</p>
<h2>The Champions</h2>
<p>Celebrities like Ebuka Obi-Uchendu, Toke Makinwa, and Falz have all spoken publicly about their own mental health journeys, normalising the conversation in ways that government campaigns never could.</p>
<p>Therapist directories like <strong>Mentally Aware Nigeria</strong> and <strong>Nigeria Psychological Association's counsellor finder</strong> have seen 300% increases in search traffic since 2023.</p>
<h2>The Work Ahead</h2>
<p>Challenges remain. Access to affordable mental healthcare in Nigeria is still limited. But the shift in conversation — from shame to openness, from denial to acknowledgment — is a vital first step. And it is well and truly underway.</p>`,
      tags: ['mental-health', 'nigeria', 'wellness', '2026'],
      views: 11234,
    },
    {
      category: 'health',
      title: 'The Nigerian Fitness Revolution: How Gym Culture Is Taking Over Lagos',
      excerpt: 'From boutique fitness studios in Victoria Island to community workout groups in Surulere, Lagos is experiencing an unprecedented fitness boom.',
      content: `<p>Lagos is getting fit. Walk through Victoria Island at 6am and you'll find the streets filled with runners. The city's gyms are oversubscribed. Boutique fitness studios offering everything from HIIT to yoga to boxing are opening at a rate of two or three per month. Something has shifted in Nigeria's commercial capital, and it's magnificent.</p>
<h2>The Numbers</h2>
<p>Gym membership in Lagos has grown by an estimated 180% since 2022, according to the Lagos Fitness Industry Association. The country now has over 2,000 registered fitness facilities, up from just 400 in 2018.</p>
<h2>Who's Driving It</h2>
<p>The fitness boom is being driven primarily by young, urban Nigerians — professionals in their 20s and 30s who have grown up watching international wellness influencers and are increasingly prioritising their physical and mental health alongside their careers.</p>
<p>Fitness influencers like David Kimani and Sandra Eze have amassed hundreds of thousands of followers by making fitness feel accessible, fun, and culturally relevant to Nigerians.</p>`,
      tags: ['fitness', 'lagos', 'wellness', 'gym-culture'],
      views: 6789,
    },
    {
      category: 'health',
      title: 'Nigerian Superfoods: 8 Local Foods That Are Nutritional Powerhouses',
      excerpt: 'Your favourite Nigerian foods are secretly some of the most nutritious on the planet. Here\'s the science behind why egusi, moringa, and ugwu should be on every table.',
      content: `<p>Nigerian cuisine has always been rich, varied, and deeply satisfying. But beyond the taste, it turns out that many of the foods at the heart of Nigerian cooking are also extraordinary nutritional powerhouses. Here are 8 Nigerian superfoods that deserve their moment in the spotlight.</p>
<h2>1. Moringa (Zogale)</h2>
<p>Gram for gram, moringa leaves contain more vitamin C than oranges, more calcium than milk, and more iron than spinach. The "miracle tree" is native to northern Nigeria and has been used in traditional medicine for centuries.</p>
<h2>2. Egusi (Melon Seeds)</h2>
<p>High in protein, healthy fats, and zinc. The base of one of Nigeria's most beloved soups also happens to be a nutritional marvel.</p>
<h2>3. Ugwu (Fluted Pumpkin Leaves)</h2>
<p>Rich in iron, folate, and vitamins A and C. Essential for pregnant women and incredible for boosting haemoglobin levels.</p>
<h2>4. Tiger Nuts (Ofio)</h2>
<p>High in resistant starch (great for gut health), vitamin E, and magnesium. The base of the popular kunu drink is a prebiotic powerhouse.</p>
<p>Eat local, eat Nigerian. Your body will thank you enormously.</p>`,
      tags: ['nigerian-superfoods', 'nutrition', 'health', 'moringa'],
      views: 8456,
    },
    {
      category: 'health',
      title: 'Stress & the Lagos Hustle: How to Protect Your Health in Nigeria\'s Most Demanding City',
      excerpt: 'Living in Lagos is exhilarating — but the stress can be physically and mentally brutal. Here\'s how to protect yourself and thrive.',
      content: `<p>Lagos doesn't sleep. It doesn't slow down. And for the millions of people who call it home, navigating its traffic, noise, competition, and pace while maintaining their health and sanity is one of life's great challenges.</p>
<p>Chronic stress has measurable, serious health consequences — from high blood pressure to immune suppression to mental health crises. And Lagos residents are, statistically, among the most chronically stressed urban populations in the world.</p>
<h2>The Science of Lagos Stress</h2>
<p>A 2025 University of Lagos study found that 68% of Lagos residents reported "frequent or constant" stress, with traffic, financial pressure, and work demands as the primary causes.</p>
<h2>Practical Stress Management for Lagosians</h2>
<p><strong>Morning routine:</strong> Even 15 minutes of quiet before the day begins — meditation, journaling, prayer — has been shown to significantly reduce cortisol levels throughout the day.</p>
<p><strong>Movement:</strong> Even a 20-minute walk has powerful stress-reducing effects. Find a park, a waterfront, or simply walk part of your commute.</p>
<p><strong>Community:</strong> Human connection is the single most powerful buffer against stress. Invest in your friendships and family relationships.</p>
<p>Lagos is worth it. But you have to protect yourself to enjoy it. Your health is your most important asset.</p>`,
      tags: ['stress', 'lagos', 'mental-health', 'wellness'],
      views: 7123,
    },

    // ── TRAVEL ────────────────────────────────────────────────────────────────
    {
      category: 'travel',
      title: '10 Hidden Gems in Nigeria That Every Citizen Should Visit Before They Die',
      excerpt: 'Beyond Lagos and Abuja, Nigeria has some of the most breathtaking landscapes, cultures, and experiences on the continent. Here are 10 that will blow your mind.',
      content: `<p>Nigeria is a country of extraordinary diversity and staggering natural beauty — and most of it remains largely undiscovered even by Nigerians themselves. Here are 10 destinations within our borders that deserve to be on every Nigerian's travel list.</p>
<h2>1. Yankari Game Reserve, Bauchi State</h2>
<p>Nigeria's largest national park, home to elephants, hippos, baboons, and the natural Wikki Warm Springs — 31°C water that flows crystal clear all year round. Genuinely world-class.</p>
<h2>2. Obudu Cattle Ranch, Cross River State</h2>
<p>Perched 1,500 metres above sea level in the Obudu Plateau, this resort offers mountain scenery that rivals anything in East Africa. The cable car ride alone is worth the trip.</p>
<h2>3. Idanre Hills, Ondo State</h2>
<p>A UNESCO World Heritage Site candidate — ancient hilltop settlements, over 600 steps to the summit, and views that will make you question why you ever considered leaving Nigeria for travel.</p>
<h2>4. Calabar, Cross River State</h2>
<p>Nigeria's "people's paradise" — a city famous for its cleanliness, hospitality, and the legendary Calabar Carnival every December, Africa's biggest street party.</p>
<p>Nigeria is extraordinary. Travel it. Know it. Love it.</p>`,
      tags: ['nigeria-travel', 'tourism', 'hidden-gems', 'explore-nigeria'],
      views: 9345,
    },
    {
      category: 'travel',
      title: 'First Class on Air Peace: Is Nigeria\'s Biggest Airline Finally World-Class?',
      excerpt: 'Air Peace has invested massively in its passenger experience. We flew their new first class London route and report back on whether it\'s worth the hype.',
      content: `<p>Air Peace has been on a mission to transform Nigeria's international aviation landscape, and their new direct Lagos-London route — operated on the brand new Embraer E195-E2 fleet — represents the most significant step yet in that journey.</p>
<p>We flew the route in their new Business Class (marketed as "First Class" on this route) to find out whether Nigeria's most ambitious airline has truly arrived on the world stage.</p>
<h2>The Verdict: Mostly Yes</h2>
<p>The seats are comfortable, fully flat, and the bed is genuinely good. The meal service was impressive — proper Nigerian and international options, served on actual crockery with real cutlery. The staff were warm, professional, and clearly well-trained.</p>
<p>Where improvement is still needed: the in-flight entertainment system feels dated, and wi-fi connectivity was inconsistent over the Atlantic.</p>
<p>But the overall experience? For a Nigerian carrier, this is a genuine achievement. Air Peace, we see you. Keep going.</p>`,
      tags: ['air-peace', 'nigeria-aviation', 'travel', 'london-route'],
      views: 5890,
    },
    {
      category: 'travel',
      title: 'African Bucket List: 7 Destinations Every Nigerian Must Visit in Their Lifetime',
      excerpt: 'From the pyramids of Egypt to the beaches of Zanzibar, these seven African destinations should be on every Nigerian traveller\'s list.',
      content: `<p>Africa is the most diverse continent on Earth — 54 countries, thousands of cultures, eight climate zones, and landscapes ranging from Saharan desert to tropical rainforest to alpine meadow. As Nigerians, we are blessed to live in the heart of it. Here are seven African destinations that every one of us should experience before we leave this earth.</p>
<h2>1. Zanzibar, Tanzania</h2>
<p>The spice island. White sand beaches, turquoise water, the magic of Stone Town, and sunsets that will rearrange your soul. Go in July-October for best weather.</p>
<h2>2. The Pyramids of Giza, Egypt</h2>
<p>They are bigger than you think. Standing at the foot of the Great Pyramid and understanding that fellow Africans built this 4,500 years ago is a moment of profound pride.</p>
<h2>3. Victoria Falls, Zimbabwe/Zambia</h2>
<p>The largest waterfall in the world. The noise, the spray, the rainbow that hangs perpetually in the mist. Nothing else like it on Earth.</p>
<h2>4. Marrakech, Morocco</h2>
<p>The medina, the souks, the food, the music, the colours. Marrakech is an assault on every sense — in the best possible way.</p>
<p>Your passport is your most important possession. Use it. Africa is waiting.</p>`,
      tags: ['africa-travel', 'bucket-list', 'zanzibar', 'nigeria-travel'],
      views: 7823,
    },
    {
      category: 'travel',
      title: 'The Complete Guide to Visiting Calabar for the December Festival',
      excerpt: 'The Calabar Carnival is Africa\'s biggest street party. Here\'s everything you need to know to plan the perfect trip — accommodation, budget, what to expect.',
      content: `<p>Every December, the city of Calabar in Cross River State transforms into the most joyful, colourful, and vibrant place on the African continent. The Calabar Carnival — often called "Africa's biggest street party" — draws hundreds of thousands of visitors from across Nigeria and the world. Here's your complete guide.</p>
<h2>When to Go</h2>
<p>The festival runs throughout December, with the main carnival parade on December 26th (Boxing Day). Plan to arrive by December 20th to catch the full programme.</p>
<h2>Where to Stay</h2>
<p><strong>Luxury:</strong> Transcorp Hotel Calabar is the premier option — book months in advance. <strong>Mid-range:</strong> Mövenpick Hotel and several boutique guesthouses around the GRA area. <strong>Budget:</strong> There are clean, safe guesthouses near State Secretariat Road for ₦15,000-25,000 per night.</p>
<h2>Budget Planning</h2>
<p>Flights from Lagos: ₦60,000-120,000 return if booked early. Hotels: ₦40,000-200,000 per night depending on category. Food and activities: ₦15,000-30,000 per day.</p>
<h2>What to Expect</h2>
<p>Colour, music, food, joy, thousands of costumed performers, and the warmest hospitality you will find anywhere in Nigeria. Calabar people are extraordinary hosts. You will leave wanting to come back every year.</p>`,
      tags: ['calabar', 'calabar-carnival', 'nigeria-travel', 'december'],
      views: 10234,
    },

    // ── FOOD ──────────────────────────────────────────────────────────────────
    {
      category: 'food',
      title: 'Jollof Wars 2026: Why Nigerian Jollof Will Always Reign Supreme',
      excerpt: 'The eternal debate has a new chapter. After a blind tasting at a London food festival, Nigerian jollof came first. We\'re just saying.',
      content: `<p>The Jollof Wars are eternal. Nigerian vs Ghanaian vs Senegalese — the debate has raged for generations and will continue for generations more. But a new chapter was written this year at the prestigious London African Food Festival, where a blind tasting panel of 50 international food critics made their verdict: <strong>Nigerian jollof wins.</strong></p>
<p>The winning entry, prepared by London-based Nigerian chef Tunde Wey, was described by judges as "smoky, deeply spiced, with a complexity of flavour that is simply unmatched." The tomato-rich base, the depth of the seasoning, and the characteristic "party jollof" smokiness that comes from the base catching slightly in the pot — these were cited as the decisive factors.</p>
<h2>The Science of Nigerian Jollof</h2>
<p>The secret, food scientists have confirmed, is in the technique. The layering of tomatoes, peppers, and stock. The patience required to allow the base to caramelise properly. The palm oil. The seasoning cube (let's be honest with ourselves). And crucially — the heat. Party jollof cooked on firewood has a smoky depth that simply cannot be replicated on a gas flame.</p>
<p>Nigerian jollof is not just food. It is culture, memory, love, and triumph in a pot. And it will always, always be the greatest.</p>`,
      tags: ['jollof-rice', 'nigerian-food', 'jollof-wars', 'cooking'],
      views: 23456,
    },
    {
      category: 'food',
      title: 'The 10 Best Restaurants in Lagos Right Now (2026 Edition)',
      excerpt: 'Lagos\'s restaurant scene has exploded in sophistication. From Ikoyi fine dining to Surulere street food, here are the 10 tables you need to book.',
      content: `<p>Lagos has quietly become one of Africa's most exciting food cities. The restaurant scene in 2026 is more diverse, more sophisticated, and more thrilling than it has ever been. Here are the 10 restaurants you should be eating at right now.</p>
<h2>1. Ikoyi (Victoria Island)</h2>
<p>Not to be confused with the London restaurant of the same name, Lagos's Ikoyi restaurant is a stunning fine dining experience that uses only Nigerian and West African ingredients. The tasting menu (₦85,000 per person) is worth every naira.</p>
<h2>2. Nkoyo (Lekki Phase 1)</h2>
<p>Contemporary Nigerian cuisine with impeccable presentation. The oxtail with pounded yam sphere is one of the most beautiful dishes in the city.</p>
<h2>3. Mama Cass (Multiple Locations)</h2>
<p>For when you need home cooking done perfectly. The best buka food in Lagos, full stop. The egusi and eba here is transcendent.</p>
<h2>4. Yellow Chilli (Ikeja)</h2>
<p>Sandra Ezekwesili's legendary restaurant chain continues to be one of the most beloved dining destinations in Lagos. The catfish pepper soup is iconic.</p>
<h2>5. Spice Route (Victoria Island)</h2>
<p>Pan-African cuisine done with flair and intelligence. Every dish tells a story about its country of origin.</p>`,
      tags: ['lagos-restaurants', 'nigerian-food', 'dining', 'food-guide'],
      views: 15678,
    },
    {
      category: 'food',
      title: 'How to Make Perfect Egusi Soup: The Definitive Nigerian Recipe',
      excerpt: 'Master Nigeria\'s most beloved soup with this step-by-step guide. From toasting the seeds to the final palm oil pour — every detail covered.',
      content: `<p>Egusi soup may be Nigeria's most beloved dish. Rich, hearty, deeply flavoured, and endlessly versatile — it's the soup that brings families together, the one you miss most when you're far from home, and the one that takes the most practice to perfect. Here is the definitive recipe.</p>
<h2>Ingredients (Serves 6)</h2>
<ul>
<li>500g ground egusi (melon seeds)</li>
<li>500g assorted meat (goat, tripe, ponmo)</li>
<li>2 large stockfish pieces</li>
<li>200ml palm oil</li>
<li>3 large tomatoes, 4 red peppers, 2 scotch bonnets — blended</li>
<li>1 large onion</li>
<li>2 seasoning cubes</li>
<li>Salt to taste</li>
<li>Handful of ugwu leaves or spinach</li>
</ul>
<h2>Method</h2>
<p><strong>Step 1:</strong> Fry your blended pepper mix in palm oil until the raw smell is completely gone and the oil begins to float — about 20 minutes on medium heat. This step is non-negotiable.</p>
<p><strong>Step 2:</strong> Add your cooked meat and stockfish with their stock. Season with cubes and salt.</p>
<p><strong>Step 3:</strong> Mix your ground egusi with a little water to form a paste. Add dollops of the paste into the cooking pot without stirring — allow it to cook in lumps for 10 minutes, then carefully break and stir.</p>
<p><strong>Step 4:</strong> Allow to simmer on low heat for 25-30 minutes, stirring occasionally. Add your greens in the last 5 minutes.</p>
<p>Serve with pounded yam, eba, or semolina. This is Nigerian food at its finest.</p>`,
      tags: ['egusi-soup', 'nigerian-recipe', 'cooking', 'nigerian-food'],
      views: 18923,
    },
    {
      category: 'food',
      title: 'Nigerian Street Food Guide: The 15 Snacks You Must Eat Before You Die',
      excerpt: 'From boli and groundnuts to suya and akara, Nigeria\'s street food scene is one of the world\'s great culinary traditions. Here\'s your essential guide.',
      content: `<p>Nigeria's street food culture is one of its greatest treasures. No Michelin-starred restaurant can replicate the experience of eating suya under the stars from a roadside mallam, or biting into freshly fried akara at 7am from a Mama Akara on your way to work. This is the food of real life — affordable, delicious, and deeply Nigerian.</p>
<h2>The Essential 15</h2>
<p><strong>1. Suya</strong> — Spiced, skewered meat grilled over charcoal. The national street food. Best eaten late at night. No ketchup, please.</p>
<p><strong>2. Akara</strong> — Fried bean cakes. Best at dawn, with pap (ogi). The original Nigerian breakfast.</p>
<p><strong>3. Boli & Groundnuts</strong> — Roasted plantain with roasted peanuts. Simple, perfect, irreplaceable.</p>
<p><strong>4. Puff Puff</strong> — Deep-fried dough balls dusted with sugar. Nigeria's answer to the doughnut, and arguably superior.</p>
<p><strong>5. Corn on the Cob (Barbeque Style)</strong> — Grilled over open coals and finished with a mixture of butter, pepper, and salt. Life-changing.</p>
<p><strong>6. Masa</strong> — Rice flour pancakes from northern Nigeria, served with miyan taushe (pumpkin soup). An underrated masterpiece.</p>
<p><strong>7. Chin Chin</strong> — Crunchy fried pastry snacks. The ultimate Nigerian travel food.</p>
<p>Nigeria's streets are a food lover's paradise. Get out there and eat.</p>`,
      tags: ['street-food', 'nigerian-food', 'suya', 'snacks'],
      views: 14567,
    },
  ];

  // Clear existing posts to avoid duplicates
  await Post.deleteMany({});
  console.log('🗑  Cleared existing posts');

  let created = 0;
  for (const p of posts) {
    const catId = catMap[p.category];
    if (!catId) { console.warn(`⚠️  No category found for slug: ${p.category}`); continue; }

    await Post.create({
      title:     p.title,
      slug:      slug(p.title),
      excerpt:   p.excerpt,
      content:   p.content,
      coverImage: (COVER as Record<string, string>)[p.category],
      category:  catId,
      author:    admin._id,
      tags:      p.tags,
      published: true,
      views:     p.views,
      createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // random within last 7 days
    });
    created++;
  }

  console.log(`✅ ${created} posts seeded across ${categoryDefs.length} categories`);
  console.log('🎉 Seeding complete!');
  process.exit(0);
}

main().catch((err) => { console.error(err); process.exit(1); });
