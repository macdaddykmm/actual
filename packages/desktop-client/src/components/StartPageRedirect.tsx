import { Navigate } from 'react-router';

import { useResponsive } from '@actual-app/components/hooks/useResponsive';

import { useFeatureFlag } from '#hooks/useFeatureFlag';
import { useSidebarMenu } from '#hooks/useSidebarMenu';

export function StartPageRedirect() {
  const { isNarrowWidth } = useResponsive();
  const { startPath } = useSidebarMenu();
  // With Guide turned on, the app opens on it
  const isGuideEnabled = useFeatureFlag('guide');

  let to = isNarrowWidth ? '/budget' : startPath;
  if (isGuideEnabled) {
    to = '/guide';
  }
  return <Navigate to={to} replace />;
}
