import re


class MessageUtil:
    def is_bank_sms(self, message):
        if not message:
            return False

        words_to_search = [
            "spent",
            "debited",
            "debit",
            "credited",
            "credit",
            "card",
            "bank",
            "upi",
            "inr",
            "rs",
            "txn",
            "transaction",
        ]
        pattern = r"\b(?:" + "|".join(re.escape(word) for word in words_to_search) + r")\b"
        return bool(re.search(pattern, message, flags=re.IGNORECASE))
