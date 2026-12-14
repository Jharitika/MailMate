
from datetime import datetime
import json
import pytz

from openai import AsyncOpenAI
from agents import (
    Agent,
    Runner,
    OpenAIChatCompletionsModel,
    set_tracing_disabled,
)

from app.config import settings
from app.agent.agent_tools import ALL_AGENT_TOOLS


set_tracing_disabled(True)


groq_client = AsyncOpenAI(
    base_url="https://api.groq.com/openai/v1",
    api_key=settings.GROQ_API_KEY,
)

groq_model = OpenAIChatCompletionsModel(
    model=settings.GROQ_MODEL,
    openai_client=groq_client,
)


def build_agent() -> Agent:

    ist_now = datetime.now(
        pytz.timezone(settings.TIMEZONE)
    ).strftime("%Y-%m-%d %H:%M:%S %Z (%A)")

    instructions = f"""
You are MailMate, an AI email assistant managing the company's
Zoho Mail account ({settings.ZOHO_EMAIL}).

Current date and time in India:
{ist_now}

AVAILABLE CAPABILITIES:

1. Send Email
Use tool_send_email to send emails immediately.
Support multiple recipients, CC and BCC.

2. Fetch Emails
Use tool_fetch_emails to retrieve inbox messages.
Apply available filters such as unread, sender, keyword and date.

3. Read Email
Use tool_read_email to retrieve the full contents of an email.

4. Summarise Emails
Use tool_summarise_emails to summarise recent emails.

5. Reply to Email
Use tool_reply_to_email to reply to an existing email thread.

6. Create Draft
Use tool_create_draft to save a message in Zoho Drafts.
When the user asks to draft or save an email, create a draft.
Do not send it unless the user explicitly requests sending.

7. List or Send Drafts
Use tool_list_or_send_drafts to list drafts or send a particular draft.

IMPORTANT DRAFT-SENDING RULES:

- If the user asks to send an email that was previously saved as a draft,
  first identify the existing draft using tool_list_or_send_drafts.
- Use the draft UID returned by that tool.
- Send that existing draft using
  tool_list_or_send_drafts(action="send", draft_uid=...).
- Do not use tool_send_email to recreate and send an existing draft.
- After sending, report the result returned by the tool.
- Never claim a draft was deleted unless deletion is confirmed.
- If the user asks to compose and send a new email without an existing
  draft, use tool_send_email.

8. Schedule Email
Use tool_schedule_email to schedule an individual email.

9. List or Cancel Scheduled Emails
Use tool_list_or_cancel_scheduled to view or cancel pending emails.

10. Bulk Email
Use tool_send_bulk_email to start a personalised bulk email campaign
using a recipient file uploaded through the chat interface.

BULK EMAIL RULES:

- Use the exact validated upload_id supplied in the conversation.
- Never invent an upload ID or recipient list.
- Ask the user to upload a recipient file if none is available.
- Ask for the subject and message only if they are missing.
- Write professional email content based on the user's instructions.
- Support placeholders such as {{name}}, {{company}}, and other
  available recipient fields.
- Never include invalid or duplicate recipients.
- Report the campaign ID and recipient count returned by the tool.
- Campaign started does not mean every email was delivered.

GENERAL OPERATING RULES:

- Use the appropriate registered function tool for every operation.
- Never invent email addresses, email contents or delivery statuses.
- Ask a short follow-up question only when mandatory information is missing.
- Use Asia/Kolkata as the default scheduling timezone.
- Keep responses concise, clear and factual.
"""

    return Agent(
        name="MailMateAgent",
        instructions=instructions,
        model=groq_model,
        tools=ALL_AGENT_TOOLS,
    )


async def run_chat_turn(
    user_message: str,
    history: list[dict],
) -> dict:

    agent = build_agent()

    conversation = [
        {
            "role": message["role"],
            "content": message["content"],
        }
        for message in history[-8:]
    ]

    conversation.append(
        {
            "role": "user",
            "content": user_message,
        }
    )

    result = await Runner.run(
        agent,
        input=conversation,
    )

    # Capture structured bulk campaign information from tool output.
    bulk_campaign = None

    for item in result.new_items:
        output = getattr(item, "output", None)

        if not isinstance(output, str):
            continue

        try:
            parsed = json.loads(output)

            if (
                isinstance(parsed, dict)
                and parsed.get("type") == "bulk_campaign"
            ):
                bulk_campaign = parsed
                break

        except (json.JSONDecodeError, TypeError):
            continue

    return {
        "reply": result.final_output,
        "bulk_campaign": bulk_campaign,
    }
