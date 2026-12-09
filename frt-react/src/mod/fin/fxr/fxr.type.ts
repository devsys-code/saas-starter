export interface ExchangeRate {
  id: string;
  from_currency_id: string;
  to_currency_id: string;
  rate: string | number;
  effective_at: string;
  source: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreateExchangeRateDto {
  from_currency_id: string;
  to_currency_id: string;
  rate: number;
  effective_at: string;
  source?: string | null;
}

export type UpdateExchangeRateDto = Partial<CreateExchangeRateDto>;
