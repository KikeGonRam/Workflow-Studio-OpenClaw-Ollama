import { CapabilitiesCard } from "../components/dashboard/CapabilitiesCard";
import { Hero } from "../components/dashboard/Hero";
import { IntegrationsCard } from "../components/dashboard/IntegrationsCard";
import { StrategyCard } from "../components/dashboard/StrategyCard";
import { useWebSocket } from "../hooks/useWebSocket.js";

export function DashboardPage() {
  const { status, isConnected } = useWebSocket();

  return (
    <>
      <Hero isConnected={isConnected} />
      <section className="grid">
        <IntegrationsCard liveStatus={status} />
        <CapabilitiesCard />
      </section>
      <StrategyCard />
    </>
  );
}
