import EnterpriseNav from "@/components/marketing/EnterpriseNav";
import NicolasChat from "@/components/nicolas/NicolasChat";
import MarketingFooter from "@/components/marketing/MarketingFooter";

interface MarketingLayoutProps {
  children: React.ReactNode;
}

const MarketingLayout = ({ children }: MarketingLayoutProps) => {
  return (
    <div className="min-h-dvh min-w-0 bg-background flex flex-col overflow-x-clip">
      <EnterpriseNav />
      <main className="flex-1 min-w-0">{children}</main>
      <MarketingFooter />
      <NicolasChat />
    </div>
  );
};

export default MarketingLayout;
