import Document, { Html, Head, Main, NextScript } from "next/document";

// GitHub Pages can't send HTTP headers, so the security policy is a meta tag.
// The SoundCloud player is the only third-party content (an iframe).
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src https://w.soundcloud.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "upgrade-insecure-requests",
].join("; ");

export default class MyDocument extends Document {
  render() {
    const pageProps = this.props.__NEXT_DATA__?.props?.pageProps || {};
    const locale = pageProps.locale || "en";
    return (
      <Html lang={locale}>
        <Head>
          {/* Production only: `next dev` needs eval for hot reloading, which this policy blocks. */}
          {process.env.NODE_ENV === "production" && <meta httpEquiv="Content-Security-Policy" content={CSP} />}
          <meta name="referrer" content="strict-origin-when-cross-origin" />
          <meta name="theme-color" content="#4f9fd6" />
          <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
          <link rel="icon" href="/favicon.png" type="image/png" sizes="32x32" />
          <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
          <link rel="manifest" href="/site.webmanifest" />
          {/* First visit to "/": send French, German and Spanish browsers to their page. */}
          {locale === "en" && <script src="/lang-redirect.js" />}
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
