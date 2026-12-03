import Head from "next/head";
import Portfolio from "components/Portfolio";
import { getContent, LOCALES, LOCALE_TAGS, DEFAULT_LOCALE, SITE_URL, localeUrl } from "i18n";

export default function Page({ locale }) {
  const content = getContent(locale);
  const { meta, profile } = content;
  const url = localeUrl(locale);
  const image = `${SITE_URL}/og.jpg`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: meta.jobTitle,
    url: SITE_URL + "/",
    sameAs: profile.sameAs,
  };

  return (
    <>
      <Head>
        <title>{meta.title}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content={meta.description} />
        <link rel="canonical" href={url} />
        {LOCALES.map(l => (
          <link key={`alt-${l}`} rel="alternate" hrefLang={l} href={localeUrl(l)} />
        ))}
        <link rel="alternate" hrefLang="x-default" href={localeUrl(DEFAULT_LOCALE)} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={profile.name} />
        <meta property="og:title" content={meta.title} />
        <meta property="og:description" content={meta.description} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={image} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content={LOCALE_TAGS[locale]} />
        {LOCALES.filter(l => l !== locale).map(l => (
          <meta key={`og-alt-${l}`} property="og:locale:alternate" content={LOCALE_TAGS[l]} />
        ))}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={meta.title} />
        <meta name="twitter:description" content={meta.description} />
        <meta name="twitter:image" content={image} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </Head>
      <Portfolio content={content} />
    </>
  );
}
