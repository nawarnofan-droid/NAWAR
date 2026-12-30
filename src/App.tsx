import { StudioProvider, useStudio } from './context/StudioContext';
import { LandingPage } from './components/LandingPage';
import { MotionStudioPage } from './components/MotionStudioPage';
import { CampaignDetailPage } from './components/CampaignDetailPage';

function StudioRouter() {
  const { view } = useStudio();

  if (view === 'studio') return <MotionStudioPage />;
  if (view === 'campaign') return <CampaignDetailPage />;
  return <LandingPage />;
}

export default function App() {
  return (
    <StudioProvider>
      <StudioRouter />
    </StudioProvider>
  );
}
