from typing import Optional

from pydantic import BaseModel, Field


class Expense(BaseModel):
    external_id: Optional[str] = Field(default=None, description="Idempotency key for this parsed message")
    user_id: Optional[str] = Field(default=None, description="User id that owns the expense")
    amount: Optional[str] = Field(default=None, description="Expense amount from the transaction")
    merchant: Optional[str] = Field(default=None, description="Merchant or bank name from the transaction")
    currency: Optional[str] = Field(default="inr", description="Currency of the transaction")
    created_at: Optional[str] = Field(default=None, description="UTC timestamp when the event was created")
