from datetime import datetime
import pytz
from openai import AsyncOpenAI
from agents import Agent, Runner, OpenAIChatCompletionsModel, set_tracing_disabled
from app.config import settings
from app.agent.agent_tools import ALL_AGENT_TOOLS

# Disable OpenAI tracing since Groq is used without an OpenAI API key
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
    ist_now = datetime.now(pytz.timezone(settings.TIMEZONE)).strftime("%Y-%m-%d %H:%M:%S %Z (%A)")
    instructions = f"""You are MailMate, an internal AI email assistant managing the company's Zoho Mail account ({settings.ZOHO_EMAIL}).
Current date and time in India (Asia/Kolkata): {ist_now}.

Strict Operating Rules:
1. Send emails immediately when asked—NEVER ask for confirmation before sending.
2. Write clean, professional email subject lines and bodies automatically when the user gives only a brief intent.
3. Ask a brief follow-up question ONLY when mandatory information is missing (e.g., missing recipient address or ambiguous schedule time).
4. Default all scheduling to India Standard Time (Asia/Kolkata) unless another timezone is explicitly stated.
5. Keep chat replies concise and factual (e.g., "Sent to 2 recipients." or "Scheduled for 12 Dec, 9:00 AM.").
"""
    return Agent(
        name="MailMateAgent",
        instructions=instructions,
        model=groq_model,
        tools=ALL_AGENT_TOOLS,
    )

async def run_chat_turn(user_message: str, history: list[dict]) -> dict:
    agent = build_agent()
    conversation = [{"role": m["role"], "content": m["content"]} for m in history[-8:]]
    conversation.append({"role": "user", "content": user_message})

    result = await Runner.run(agent, input=conversation)
    return {
        "reply": result.final_output,
    }