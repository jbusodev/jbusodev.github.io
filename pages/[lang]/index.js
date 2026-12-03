import Page from "components/Page";
import { LOCALES, DEFAULT_LOCALE } from "i18n";

// Pre-renders /fr/, /de/ and /es/ (English lives at the root).
export default function LocalePage({ locale }) {
  return <Page locale={locale} />;
}

export function getStaticPaths() {
  return {
    paths: LOCALES.filter(l => l !== DEFAULT_LOCALE).map(lang => ({ params: { lang } })),
    fallback: false,
  };
}

export function getStaticProps({ params }) {
  return { props: { locale: params.lang } };
}
