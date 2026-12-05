import { useFormat } from '#hooks/useFormat';

/**
 * Whole amounts with a currency symbol: the budget's own currency when one is
 * set, otherwise dollars, since Guide's figures read as money at a glance
 */
export function useGuideMoney() {
  const format = useFormat();
  const hasCurrency = format.currency.code !== '';

  return (value: number) => {
    const text = format(value, 'financial-no-decimals');
    if (hasCurrency) {
      return text;
    }
    return value < 0 ? '-$' + text.slice(1) : '$' + text;
  };
}
