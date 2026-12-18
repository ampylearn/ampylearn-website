/** Everything stored about a booking request. Children's data: keep it minimal. */
export type Lead = {
  /** Random. The same on every retry, so that receivers can skip repeats. */
  id: string;
  parentName: string;
  /** E.164: "+", country code, number. */
  phone: string;
  pupilName: string;
  grade: string;
  board: string;
  subjects: string[];
  challenge: string;
  /** ISO 8601 */
  submittedAt: string;
  /** Path of the page it was sent from. */
  source: string;
};
