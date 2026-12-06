import { useSyncedPref } from './useSyncedPref';

/**
 * Options for Guide's whole Track view: looking ahead into projections (on
 * unless turned off), and a legend on each section (shown unless hidden)
 */
export function useTrackSettings() {
  const [showProjections, setShowProjections] = useSyncedPref(
    'guide.showProjections',
  );
  const [hideLegends, setHideLegends] = useSyncedPref('guide.hideLegends');

  return {
    showProjections: showProjections !== 'false',
    showLegends: hideLegends !== 'true',
    setShowProjections: (value: boolean) =>
      setShowProjections(value ? 'true' : 'false'),
    setShowLegends: (value: boolean) =>
      setHideLegends(value ? 'false' : 'true'),
  };
}
