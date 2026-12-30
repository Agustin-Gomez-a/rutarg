export type LivePoint = {
  latitude: number;
  longitude: number;
  accuracyM: number | null;
  recordedAt: string;
};

export type LiveSessionView = {
  id: string;
  title: string;
  shareToken: string;
  riderName: string;
  bikeModel: string | null;
  startedAt: string;
  endedAt: string | null;
  active: boolean;
  latitude: number | null;
  longitude: number | null;
  accuracyM: number | null;
  lastLocationAt: string | null;
  points?: LivePoint[];
};
