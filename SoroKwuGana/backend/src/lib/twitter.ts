/**
 * Post a tweet when an article is published.
 * Uses X API v2 with OAuth 1.0a (user context).
 *
 * Required .env variables:
 *   TWITTER_API_KEY
 *   TWITTER_API_SECRET
 *   TWITTER_ACCESS_TOKEN
 *   TWITTER_ACCESS_SECRET
 */
import crypto from 'crypto';

function oauthSign(
  method: string,
  url: string,
  params: Record<string, string>,
  consumerKey: string,
  consumerSecret: string,
  tokenSecret: string,
): string {
  const sorted = Object.keys(params)
    .sort()
    .map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
    .join('&');

  const base = [
    method.toUpperCase(),
    encodeURIComponent(url),
    encodeURIComponent(sorted),
  ].join('&');

  const signingKey = `${encodeURIComponent(consumerSecret)}&${encodeURIComponent(tokenSecret)}`;

  return crypto.createHmac('sha1', signingKey).update(base).digest('base64');
}

export async function tweetPost(post: {
  title: string;
  slug: string;
  excerpt?: string;
  category?: { name: string };
}): Promise<void> {
  const {
    TWITTER_API_KEY: apiKey,
    TWITTER_API_SECRET: apiSecret,
    TWITTER_ACCESS_TOKEN: accessToken,
    TWITTER_ACCESS_SECRET: accessSecret,
  } = process.env;

  if (!apiKey || !apiSecret || !accessToken || !accessSecret) {
    console.warn('⚠️  Twitter/X credentials not set — skipping auto-tweet');
    return;
  }

  const url = 'https://api.twitter.com/2/tweets';
  const siteUrl = process.env.SITE_URL ?? 'https://sorokwugana.com.ng';
  const articleUrl = `${siteUrl}/article/${post.slug}`;

  // Build tweet text — max 280 chars
  const categoryTag = post.category?.name
    ? `#${post.category.name.replace(/\s+/g, '')} `
    : '';
  const text = `📰 ${post.title}\n\n${categoryTag}#SoroKwuGana #NaijaEntertainment\n\n${articleUrl}`;
  const tweetText = text.length > 280 ? text.slice(0, 277) + '…' : text;

  const nonce = crypto.randomBytes(16).toString('hex');
  const timestamp = Math.floor(Date.now() / 1000).toString();

  const oauthParams: Record<string, string> = {
    oauth_consumer_key:     apiKey,
    oauth_nonce:            nonce,
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp:        timestamp,
    oauth_token:            accessToken,
    oauth_version:          '1.0',
  };

  const signature = oauthSign('POST', url, oauthParams, apiKey, apiSecret, accessSecret);
  oauthParams.oauth_signature = signature;

  const authHeader = 'OAuth ' + Object.keys(oauthParams)
    .sort()
    .map(k => `${encodeURIComponent(k)}="${encodeURIComponent(oauthParams[k])}"`)
    .join(', ');

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': authHeader,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text: tweetText }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Twitter API error ${response.status}: ${err}`);
  }

  const result = await response.json() as { data?: { id: string; text: string } };
  console.log(`🐦 Tweeted: https://x.com/SoroKwuGan1l/status/${result.data?.id}`);
}
