/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { RouterProvider, useRouter } from './lib/router';
import { EcoTrackProvider } from './lib/store';
import { ConsumptionPage } from './pages/ConsumptionPage';
import { HomeDashboardPage } from './pages/HomeDashboardPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { MyUsagePage } from './pages/MyUsagePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProfilePage } from './pages/ProfilePage';
import { ReportWastePage } from './pages/ReportWastePage';
import { SavingsRecordPage } from './pages/SavingsRecordPage';
import { SignUpPage } from './pages/SignUpPage';

function EcoTrackRoutes() {
  const { route } = useRouter();

  switch (route) {
    case '/':
      return <LandingPage />;
    case '/login':
      return <LoginPage />;
    case '/signup':
      return <SignUpPage />;
    case '/dashboard':
      return <HomeDashboardPage />;
    case '/report-waste':
      return <ReportWastePage />;
    case '/consumption':
      return <ConsumptionPage />;
    case '/savings':
      return <SavingsRecordPage />;
    case '/my-usage':
      return <MyUsagePage />;
    case '/profile':
      return <ProfilePage />;
    case '/404':
    default:
      return <NotFoundPage />;
  }
}

export default function App() {
  return (
    <EcoTrackProvider>
      <RouterProvider>
        <EcoTrackRoutes />
      </RouterProvider>
    </EcoTrackProvider>
  );
}
