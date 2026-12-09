export interface Currency {
  id: string;
  code: string;
  name: string;
  symbol: string;
  decimals: number;
  is_base: boolean;
  allows_subscription: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreateCurrencyDto {
  code: string;
  name: string;
  symbol: string;
  decimals?: number;
  is_base?: boolean;
  allows_subscription?: boolean;
}

export type UpdateCurrencyDto = Partial<CreateCurrencyDto>;
