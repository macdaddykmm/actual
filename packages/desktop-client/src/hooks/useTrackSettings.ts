import { useSyncedPref } from './useSyncedPref';

/**
 * Options for Guide's whole Track view: looking ahead into projections (on
 * unless turned off), a legend on each section (shown unless hidden),
 * paycheck-day notches on the spending tracks (hidden unless shown), and
 * trend charts in place of flexible spending's bars (off unless turned on)
 */
export function useTrackSettings() {
  const [showProjections, setShowProjections] = useSyncedPref(
    'guide.showProjections',
  );
  const [hideLegends, setHideLegends] = useSyncedPref('guide.hideLegends');
  const [showPaydays, setShowPaydays] = useSyncedPref('guide.showPaydays');

  const [showTrends, setShowTrends] = useSyncedPref('guide.showTrends');

  return {
    showProjections: showProjections !== 'false',
    showLegends: hideLegends !== 'true',
    showPaydays: showPaydays === 'true',
    showTrends: showTrends === 'true',
    setShowProjections: (value: boolean) =>
      setShowProjections(value ? 'true' : 'false'),
    setShowLegends: (value: boolean) =>
      setHideLegends(value ? 'false' : 'true'),
    setShowPaydays: (value: boolean) =>
      setShowPaydays(value ? 'true' : 'false'),
    setShowTrends: (value: boolean) => setShowTrends(value ? 'true' : 'false'),
  };
}
