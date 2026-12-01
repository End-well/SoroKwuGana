import { useEffect } from 'react';

interface Props {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article';
}

const SITE_NAME = 'SoroKwuGana';
const DEFAULT_IMAGE = 'https://sorokwugana.com.ng/og-default.jpg';
const BASE_URL = 'https://sorokwugana.com.ng';
const X_HANDLE = '@SoroKwuGan1l';

export default function PageMeta({ title, description, image, url, type = 'website' }: Props) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} — ${SITE_NAME}`
      : `${SITE_NAME} — Nigeria's Entertainment & Lifestyle Hub`;
    const desc = description ?? "Your No.1 source for Nollywood, Afrobeats, celebrity gossip, fashion, beauty and lifestyle from Nigeria.";
    const img = image ?? DEFAULT_IMAGE;
    const pageUrl = url ? `${BASE_URL}${url}` : BASE_URL;

    document.title = fullTitle;

    const setMeta = (selector: string, content: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        const isProp = selector.includes('property=');
        el.setAttribute(isProp ? 'property' : 'name',
          selector.replace(/\[(property|name)="(.+?)"\]/, '$2'));
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('[name="description"]', desc);
    setMeta('[property="og:title"]', fullTitle);
    setMeta('[property="og:description"]', desc);
    setMeta('[property="og:image"]', img);
    setMeta('[property="og:url"]', pageUrl);
    setMeta('[property="og:type"]', type);
    setMeta('[name="twitter:card"]', 'summary_large_image');
    setMeta('[name="twitter:title"]', fullTitle);
    setMeta('[name="twitter:description"]', desc);
    setMeta('[name="twitter:image"]', img);
    setMeta('[name="twitter:site"]', X_HANDLE);
    setMeta('[name="twitter:creator"]', X_HANDLE);
  }, [title, description, image, url, type]);

  return null;
}
