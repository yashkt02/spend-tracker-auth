export type Session = {
  username: string;
  accessToken: string;
  refreshToken: string;
};

export type SignupPayload = {
  username: string;
  password: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number?: number;
};

export type ExpenseRecord = {
  external_id?: string;
  amount?: string;
  user_id?: string;
  merchant?: string;
  currency?: string;
  created_at?: string;
};

export type ExpenseDraft = {
  merchant: string;
  amount: string;
  currency: string;
  createdAt: string;
};
