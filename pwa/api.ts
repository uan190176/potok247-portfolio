// Только поля контракта, которые читают примеры.
export type ColumnSchedule = {
  is_working?: boolean;
  start_min?: number;
  end_min?: number;
  day_kind?: string;
  breaks?: { start: number; end: number }[];
};
export type Card = {
  start_min: number;
  end_min: number;
  payment?: {
    total_label?: string;
    total_amount?: number;
    paid_label?: string;
    paid_amount?: number;
  };
};
export type Column = { kind?: string; schedule: ColumnSchedule; cards: Card[] };
export type Journal = { axis_start: number; axis_end: number };
