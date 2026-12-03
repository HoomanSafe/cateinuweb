import { useCallback, useEffect, useState } from 'react';
import { BuySection } from './components/BuySection';
import { CoinBurstProvider } from './components/CoinBurstContext';
import { CommunitySection } from './components/CommunitySection';
import { CursorGlow } from './components/CursorGlow';
import { FilmSection } from './components/FilmSection';
import { FooterSection } from './components/FooterSection';
import { HeroSection } from './components/HeroSection';
import { MarqueeStrip } from './components/MarqueeStrip';
import { MeetSection } from './components/MeetSection';
import { MemeVaultPage } from './components/MemeVaultPage';
import { Navbar } from './components/Navbar';
import { PayoutCounter } from './components/PayoutCounter';
import { RewardsDashboard } from './components/RewardsDashboard';
import { StorySection } from './components/StorySection';
import { SwapAndChartModal } from './components/SwapAndChartModal';
import { TokenomicsSection } from './components/TokenomicsSection';
import { VaultPreview } from './components/VaultPreview';
import type { TotalRewardsResponse } from './lib/rewardsEngine';

export default function App() {
  const [route, setRoute] = useState<'home' | 'memes'>(() =>
    typeof window !== 'undefined' && window.location.pathname.startsWith('/memes')
      ? 'memes'
      : 'home'
  );
  const [initialMemeId, setInitialMemeId] = useState<string | undefined>(() =>
    typeof window !== 'undefined' && window.location.hash
      ? window.location.hash.slice(1)
      : undefined
  );
  const [modalMode, setModalMode] = useState<'buy' | 'chart' | null>(null);
  const [totalData, setTotalData] = useState<TotalRewardsResponse | null>(null);

  const fetchTotal = useCallback(async () => {
    try {
      const res = await fetch('/api/total');
      if (!res.ok) return;
      const json = (await res.json()) as TotalRewardsResponse;
      if (json.ready) {
        setTotalData(json);
      }
    } catch {
      // Retain existing state if network offline
    }
  }, []);

  useEffect(() => {
    void fetchTotal();
    const id = window.setInterval(() => {
      if (!document.hidden) void fetchTotal();
    }, 60000);
    return () => window.clearInterval(id);
  }, [fetchTotal]);

  useEffect(() => {
    const onPopState = () => {
      const isMemes = window.location.pathname.startsWith('/memes');
      setRoute(isMemes ? 'memes' : 'home');
      setInitialMemeId(
        isMemes && window.location.hash ? window.location.hash.slice(1) : undefined
      );
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (nextRoute: 'home' | 'memes', hash?: string) => {
    setRoute(nextRoute);
    if (nextRoute === 'memes') {
      const targetUrl = hash ? `/memes#${hash}` : '/memes';
      window.history.pushState(null, '', targetUrl);
      setInitialMemeId(hash);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const targetUrl = hash && hash !== '#top' ? `/${hash}` : '/';
      window.history.pushState(null, '', targetUrl);
      setInitialMemeId(undefined);
      if (hash && hash !== '#top') {
        requestAnimationFrame(() => {
          const el = document.querySelector(hash);
          el?.scrollIntoView({ behavior: 'smooth' });
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleRefreshTotal = (updated?: TotalRewardsResponse) => {
    if (updated) {
      setTotalData(updated);
    } else {
      void fetchTotal();
    }
  };

  return (
    <CoinBurstProvider>
      <CursorGlow />
      <Navbar
        currentRoute={route}
        onNavigate={navigate}
        onOpenBuyModal={() => setModalMode('buy')}
      />

      <main>
        {route === 'memes' ? (
          <MemeVaultPage
            initialMemeId={initialMemeId}
            onBackHome={() => navigate('home', '#top')}
          />
        ) : (
          <>
            <HeroSection
              onOpenBuyModal={() => setModalMode('buy')}
              onOpenChartModal={() => setModalMode('chart')}
            />
            <MarqueeStrip />
           {/* <PayoutCounter totalData={totalData} /> */}
            <FilmSection />
            <MeetSection />
            <StorySection />
            <TokenomicsSection />
            {/* <RewardsDashboard totalData={totalData} onRefreshTotal={handleRefreshTotal} /> */}
            <BuySection onOpenBuyModal={() => setModalMode('buy')} />
            <VaultPreview onOpenVault={(memeId) => navigate('memes', memeId)} />
            <CommunitySection onOpenChartModal={() => setModalMode('chart')} />
          </>
        )}
      </main>

      <FooterSection
        onNavigate={navigate}
        onOpenBuyModal={() => setModalMode('buy')}
      />

      <SwapAndChartModal
        mode={modalMode}
        totalData={totalData}
        onClose={() => setModalMode(null)}
        onRefreshTotal={handleRefreshTotal}
      />
    </CoinBurstProvider>
  );
}
