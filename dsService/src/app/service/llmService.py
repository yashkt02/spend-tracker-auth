import re

from .Expense import Expense


class LLMService:
    def run_llm(self, message):
        normalized_message = " ".join((message or "").split())
        return Expense(
            amount=self._extract_amount(normalized_message),
            merchant=self._extract_merchant(normalized_message),
            currency=self._extract_currency(normalized_message),
        )

    def _extract_amount(self, message):
        patterns = [
            r"(?:inr|rs\.?|rupees?)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)",
            r"([0-9][0-9,]*(?:\.[0-9]{1,2})?)\s*(?:inr|rs\.?|rupees?)",
        ]
        for pattern in patterns:
            match = re.search(pattern, message, flags=re.IGNORECASE)
            if match:
                return match.group(1).replace(",", "")
        return None

    def _extract_merchant(self, message):
        patterns = [
            r"\bat\s+([a-z0-9 &._-]+?)(?:\s+on\b|\s+via\b|\s+using\b|\.|,|$)",
            r"\bto\s+([a-z0-9 &._-]+?)(?:\s+on\b|\s+via\b|\s+using\b|\.|,|$)",
            r"\bfrom\s+([a-z0-9 &._-]+?)(?:\s+on\b|\s+via\b|\s+using\b|\.|,|$)",
            r"\bwith\s+([a-z0-9 &._-]+?)(?:\s+on\b|\s+via\b|\s+using\b|\.|,|$)",
            r"\byour\s+([a-z0-9 &._-]+?)\s+(?:credit|debit)\s+card\b",
        ]
        for pattern in patterns:
            match = re.search(pattern, message, flags=re.IGNORECASE)
            if match:
                merchant = match.group(1).strip(" .,-")
                if merchant:
                    return merchant
        return None

    def _extract_currency(self, message):
        if re.search(r"\b(?:inr|rs\.?|rupees?)\b", message, flags=re.IGNORECASE):
            return "inr"
        return "inr"
