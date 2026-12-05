/** Lets the "today" tag be dragged to another day of the month */
export type DayScrub = {
  month: string;
  /** The day being shown */
  day: number;
  /** The real today */
  today: number;
  daysInMonth: number;
  /** The latest day the tag can reach: today, or the month's end to look ahead */
  maxDay: number;
  onDayChange: (day: number) => void;
};

/** A day income arrived or is expected, for a small mark in a header */
export type IncomeMark = {
  key: string;
  /** Where it lands on the month, from 0 to 1 */
  fraction: number;
  /** Arrived, rather than still expected */
  isReceived: boolean;
  /** Expected, but counted as arrived for a day still ahead */
  isProjected: boolean;
  /** What it is, for its tooltip */
  label: string;
};
