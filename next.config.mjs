// Plain-object JS config: Hostinger reads it on every Next.js version and adds `output: "standalone"` itself.
/** Security headers for every response. */
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];
/** @type {import('next').NextConfig} */
const config = {
  poweredByHeader: false,
  // Hostinger's Next.js image-optimizer route can stall indefinitely. The
  // website's own images are production-ready, so serve them directly.
  images: {
    unoptimized: true,
    // Extension icons from the shared catalog: flightcoders.com and the Marketplace CDN.
    remotePatterns: [{ protocol: "https", hostname: "avatars.githubusercontent.com" }, { protocol: "https", hostname: "flightcoders.com" }, { protocol: "https", hostname: "**.gallerycdn.vsassets.io" }],
  },
  // The AI gateway reads its app profiles at runtime: ship them with the API routes.
  outputFileTracingIncludes: { "/api/v1/**": ["./content/ai-apps/**"] },
  // api.veyraeditor.com/v1/... (and veyraeditor.com/v1/...) is the AI gateway in app/api/v1.
  // Posts merged into a fuller one keep working: old links and search results land on the merged post.
  async redirects() {
    return [
      { source: "/blog/salesforce-studio-chrome-firefox", destination: "/blog/introducing-salesforce-studio", permanent: true },
      // Veyra Meetup is now Kinly, a FlightCoders app.
      { source: "/meetup", destination: "/flightcoders/kinly", permanent: true },
      { source: "/meetup/:path*", destination: "/flightcoders/kinly/:path*", permanent: true },
      { source: "/blog/why-veyra-is-10-mb", destination: "/blog/lightweight-vs-code-alternative-less-memory", permanent: true },
    ];
  },
  async rewrites() {
    return [{ source: "/v1/:path*", destination: "/api/v1/:path*" }];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Images and fonts in public/ change rarely: let browsers keep them for a week.
      { source: "/:all*(png|webp|svg|jpg|jpeg|ico|woff2)", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }] },
    ];
  },
};
export default config;
