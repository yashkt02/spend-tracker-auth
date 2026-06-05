import hashlib
from datetime import datetime, timezone

from .llmService import LLMService
from ..utils.messagesUtil import MessageUtil


class MessageService:
    def __init__(self):
        self.message_util = MessageUtil()
        self.llm_service = LLMService()

    def process_message(self, user_id, message):
        if not self.message_util.is_bank_sms(message):
            return None

        expense = self.llm_service.run_llm(message)
        if not expense.amount:
            return None

        expense.user_id = user_id
        expense.external_id = self._external_id(user_id, message)
        expense.created_at = datetime.now(timezone.utc).isoformat()
        return expense

    def _external_id(self, user_id, message):
        value = f"{user_id or ''}:{' '.join((message or '').split()).lower()}"
        return hashlib.sha256(value.encode("utf-8")).hexdigest()
