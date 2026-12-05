import { useSyncedPref } from './useSyncedPref';

/**
 * Options for Guide's whole Track view, both on unless turned off: looking
 * ahead into projections, and a legend on each section
 */
export function useTrackSettings() {
  const [showProjections, setShowProjections] = useSyncedPref(
    'guide.showProjections',
  );
  const [showLegends, setShowLegends] = useSyncedPref('guide.showLegends');

  return {
    showProjections: showProjections !== 'false',
    showLegends: showLegends !== 'false',
    setShowProjections: (value: boolean) =>
      setShowProjections(value ? 'true' : 'false'),
    setShowLegends: (value: boolean) =>
      setShowLegends(value ? 'true' : 'false'),
  };
}
