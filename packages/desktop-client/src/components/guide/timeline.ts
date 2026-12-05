/** Lets the "today" tag be dragged back to an earlier day of the month */
export type DayScrub = {
  month: string;
  /** The day being shown */
  day: number;
  /** The real today; the tag can't go past it */
  today: number;
  daysInMonth: number;
  onDayChange: (day: number) => void;
};

/** A day income arrived or is expected, for a small mark in a header */
export type IncomeMark = {
  key: string;
  /** Where it lands on the month, from 0 to 1 */
  fraction: number;
  /** Arrived, rather than still expected */
  isReceived: boolean;
  /** What it is, for its tooltip */
  label: string;
};
