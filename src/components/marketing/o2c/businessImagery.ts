import platform from "@/assets/business/platform-workflow-hd.webp.asset.json";
import platformCard from "@/assets/business/platform-card.webp.asset.json";
import transformation from "@/assets/business/transformation-workflow-hd.webp.asset.json";
import transformationCard from "@/assets/business/transformation-card.webp.asset.json";
import apps from "@/assets/business/apps-workflow-hd.webp.asset.json";
import appsCard from "@/assets/business/apps-card.webp.asset.json";

// Generated hero workflows and licensed card photography are illustrative, not customer data.
export const BUSINESS_IMAGERY = {
  platform: { hero: platform.url, card: platformCard.url, alt: "High-definition architectural quote-to-cash and AI revenue intelligence workflow diagram" },
  transformation: { hero: transformation.url, card: transformationCard.url, alt: "High-definition order-to-cash transformation swimlanes, approval gates, and settlement architecture" },
  apps: { hero: apps.url, card: appsCard.url, alt: "High-definition modular custom business application workflow architecture" },
} as const;