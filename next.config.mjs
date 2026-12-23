import mdx from "@next/mdx";

const withMDX = mdx({
  extension: /\.mdx?$/,
  options: {},
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  transpilePackages: ["next-mdx-remote"],
  // loads its languages by file name, which only works outside the bundle
  serverExternalPackages: ["prismjs"],
  // Every page is built ahead, so the server needs no pictures. Without this each of its
  // functions gets a copy of /public, and hosts refuse them once they grow past 250 MB.
  outputFileTracingExcludes: { "/**": ["./public/**/*"] },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.google.com",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "academy.hackthebox.com",
        pathname: "**",
      },
    ],
  },
  sassOptions: {
    compiler: "modern",
    silenceDeprecations: ["legacy-js-api"],
  },
  // Serve PDFs (e.g. the CV) so browsers open them in a tab instead of downloading.
  async headers() {
    return [
      {
        source: "/files/:path*.pdf",
        headers: [
          { key: "Content-Type", value: "application/pdf" },
          { key: "Content-Disposition", value: "inline" },
        ],
      },
    ];
  },
};

export default withMDX(nextConfig);
