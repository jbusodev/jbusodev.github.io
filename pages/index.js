import Page from "components/Page";
import { DEFAULT_LOCALE } from "i18n";

export default function IndexPage({ locale }) {
  return <Page locale={locale} />;
}

export function getStaticProps() {
  return { props: { locale: DEFAULT_LOCALE } };
}
