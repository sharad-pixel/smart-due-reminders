import platform from "@/assets/business/platform-bold.webp.asset.json";
import platformCard from "@/assets/business/platform-card.webp.asset.json";
import transformation from "@/assets/business/transformation-bold.webp.asset.json";
import transformationCard from "@/assets/business/transformation-card.webp.asset.json";
import apps from "@/assets/business/apps-bold.webp.asset.json";
import appsCard from "@/assets/business/apps-card.webp.asset.json";

// Generated hero scenes and licensed card photography illustrate work contexts, not customers.
export const BUSINESS_IMAGERY = {
  platform: { hero: platform.url, card: platformCard.url, alt: "Business colleagues reviewing financial documents and plans at a shared desk" },
  transformation: { hero: transformation.url, card: transformationCard.url, alt: "Colleagues coordinating work across a shared business operations workspace" },
  apps: { hero: apps.url, card: appsCard.url, alt: "Business collaborators reviewing a digital workflow together on a laptop" },
} as const;