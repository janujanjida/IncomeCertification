import type { NextConfig } from "next";

// Get basePath from environment variable (set by GitHub Actions)
// If GITHUB_REPOSITORY is in format "username/username.github.io", basePath is empty
// Otherwise, basePath is "/<repo-name>"
const getBasePath = (): string => {
  const repoName = process.env.GITHUB_REPOSITORY_NAME || "";
  const githubRepo = process.env.GITHUB_REPOSITORY || "";
  
  // If GITHUB_REPOSITORY is set, check if it's a user/organization page
  if (githubRepo) {
    const [owner, repo] = githubRepo.split("/");
    if (repo === `${owner}.github.io`) {
      return "";
    }
    return `/${repo}`;
  }
  
  // Fallback: use GITHUB_REPOSITORY_NAME if set
  if (repoName) {
    return `/${repoName}`;
  }
  
  // Default: no basePath (for local development)
  return "";
};

const basePath = getBasePath();
const isGitHubPages = process.env.NEXT_EXPORT === "true" || process.env.GITHUB_REPOSITORY !== undefined;

const nextConfig: NextConfig = {
  // Enable static export for GitHub Pages
  output: isGitHubPages ? "export" : undefined,
  
  // Set basePath for GitHub Pages (empty for user/organization pages, /repo-name for project pages)
  basePath: isGitHubPages ? (basePath || undefined) : undefined,
  
  // Set assetPrefix to match basePath
  assetPrefix: isGitHubPages ? (basePath || undefined) : undefined,
  
  // Disable image optimization for static export
  images: {
    unoptimized: true,
  },
  
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
    }
    return config;
  },
};

export default nextConfig;

