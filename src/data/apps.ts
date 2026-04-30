import { AppItem } from "../types";

const now = Date.now();

export const defaultApps: AppItem[] = [
  {
    name: "ALEX",
    slug: "alex",
    logo: "A",
    logoImage: "https://www.alexlab.co/favicon.ico",
    category: "DeFi",
    description: "A DeFi hub for trading and earning on Stacks.",
    fullDescription:
      "ALEX is a DeFi hub on Stacks where users can trade, earn, and explore Bitcoin-powered financial tools.",
    website: "https://www.alexlab.co",
    xUrl: "https://x.com/alexlablabs",
    featured: true,
    auditStatus: "Unknown",
    riskLevel: "Medium",
    createdAt: now - 100000,
  },
  {
    name: "Leather",
    slug: "leather",
    logo: "L",
    logoImage: "https://leather.io/favicon.ico",
    category: "Wallets",
    description: "Bitcoin + Stacks wallet.",
    fullDescription:
      "Leather helps users manage Bitcoin and Stacks assets and connect to ecosystem apps.",
    website: "https://leather.io",
    xUrl: "https://x.com/LeatherBTC",
    featured: true,
    auditStatus: "Unknown",
    riskLevel: "Low",
    createdAt: now - 200000,
  },
  {
    name: "Gamma",
    slug: "gamma",
    logo: "G",
    logoImage: "https://gamma.io/favicon.ico",
    category: "NFTs",
    description: "Bitcoin NFT platform.",
    fullDescription:
      "Gamma is a platform for discovering, collecting, and creating Bitcoin NFTs.",
    website: "https://gamma.io",
    xUrl: "https://x.com/trygamma",
    featured: true,
    auditStatus: "Unknown",
    riskLevel: "Low",
    createdAt: now - 300000,
  },
  {
    name: "Console",
    slug: "console",
    logo: "C",
    logoImage: "",
    category: "Developer Tools",
    description: "A developer portal for building on Stacks.",
    fullDescription:
      "Console helps builders explore tools, docs, and resources for shipping apps in the Stacks ecosystem.",
    website: "https://console.stacks.co",
    xUrl: "https://x.com/Stacks",
    featured: false,
    auditStatus: "Unknown",
    riskLevel: "Unknown",
    createdAt: now - 400000,
  },
];