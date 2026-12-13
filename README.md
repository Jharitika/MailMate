# MailMate — AI Zoho Mail Assistant

MailMate manages an internal Zoho Mail account via natural-language chat (powered by OpenAI Agents SDK + Groq) alongside full Inbox, Compose, Drafts, Scheduled, and Bulk Mail interfaces.

## Setup & Running

1. **Database**
   - Import `database/schema.sql` into MySQL (`mysql -u root -p < database/schema.sql`).

2. **Environment**
   - Copy `.env.example` to `.env` in the root `MailMate/` folder and fill in your Groq API key, Zoho Mail credentials (use an App-Specific Password if 2FA is enabled), and MySQL credentials.

3. **Backend**
   ```bash
   cd backend
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   uvicorn app.main:app --reload --port 8000

4. **Frontend**
    ```bash
    cd frontend
    npm install
    npm run dev