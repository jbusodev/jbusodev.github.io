/** @type {import('next').NextConfig} */
module.exports = {
  // Static HTML export for GitHub Pages (served from the site root).
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: false,
};
