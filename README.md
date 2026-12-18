# ISI Smart Hub

My family has run **Indian Silicon Industry (ISI)** for over 25 years. We sell paver and tile moulds, 3D wall panel moulds, tile making machines, oxide colours and construction chemicals, mostly wholesale and mostly over WhatsApp.

I built ISI Smart Hub to fix two everyday problems I saw at our shop:

1. **Customers** kept asking on WhatsApp "which designs do you have?" and we kept sending photos one by one.
2. **Stock** was tracked in bill books and memory. Nobody knew exactly what was left until a customer asked for it.

So the project has two parts: a website where customers can see every design and ask questions, and an owner panel where my family can update stock just by uploading a bill photo, speaking, or typing a line.

**Live site:** https://isi-smart-hub-opal.vercel.app
**Demo video:** coming soon

---

## What it does

### Customer side
- **Catalog of 155 products** in 10 categories. You can search by name or design code (like `WP-07`). Every product has a "Get rate on WhatsApp" button that opens WhatsApp with the design name already typed. We don't show rates on the site because they depend on quantity.
- **Ask ISI**, a chat assistant. You pick the answer language first (Hindi, English or Hinglish), then type or speak your question. It answers only from our real product list and shows matching designs as small cards. It never gives prices; it sends you to WhatsApp for that.
- **Photo search.** Upload a photo of any tile or panel you liked, and it shows the closest designs we have.
- **SEO**: a separate page for each category, proper titles and descriptions, sitemap, robots.txt and structured data, so the business can show up on Google.

### Owner side (login)
- **Stock manager**: all products with private rates, stock and a low-stock alert level.
- **Smart entries**: upload a bill photo or PDF (printed or handwritten), speak in Hindi/English, or type something like `Ramesh ji Rohtak, 10 piece WP-07, payment baaki`. The AI fills a form with the customer, items, quantities and payment status. You check it and press Confirm, and stock goes down for a sale or up for new stock. Every change is logged and can be undone.
- **Reminders**: low stock, unpaid bills (with part payments), and customers who haven't ordered in 15 days, each with a WhatsApp button that opens a ready message.
- **Reports**: sales, money received vs pending, pieces sold, a chart for 7 days to 1 year, top products, top customers, and how many entries came from photos, voice or typing.

---

## How the AI parts work

**Reading bills.** The bill (image, voice text or typed text) goes to Google Gemini with a fixed JSON schema, so the answer always comes back in the same shape. Then each line is matched to a product in this order:
design code in the text → a name we learned before → the AI's guess → closest spelling.
When the owner corrects a match once, the app remembers that wording for next time. Nothing changes in stock until the owner confirms, and the update runs in one database transaction with row locks, so two entries can't mess up the same product.

**Ask ISI.** Sending all 155 products with every question was slow, so first the backend picks the ~30 products that match the question (design codes, category words in English, Hinglish and Hindi like *deewar*, *chhat*, *rang*, and name words). Only those go to the model, along with basic business facts and strict rules: no prices, no made-up facts, only ISI topics.

**Photo search.** A script looks at every product photo once and saves a short description of it (pattern, shape, colours) in `backend/app/visual_index.json`. When a customer sends a photo, the model compares it with those descriptions and picks the closest designs.

---

## Tech used

| Part | Tools |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS v4, Web Speech API (voice) |
| Backend | FastAPI, Pydantic, SQLAlchemy, JWT + bcrypt |
| Database | PostgreSQL on Supabase |
| AI | Google Gemini (`google-genai`) |
| Hosting | Vercel (website), Render (API), GitHub Actions (daily keep-alive) |

```mermaid
flowchart LR
    A[Customer / Owner] --> B[Next.js on Vercel]
    B -->|REST API, JWT for owner| C[FastAPI on Render]
    C --> D[(PostgreSQL on Supabase)]
    C --> E[Google Gemini]
    F[GitHub Actions] -->|daily ping| C
```

---

## Problems I ran into (and what I did)

- **Gemini returning 503 "model overloaded" or timing out.** I added retries with waiting time, a backup model, and request timeouts. If both fail, the user gets a friendly message instead of a broken page.
- **The chat was too slow.** I wrote `scripts/test_chat_speed.py` to test every model my key could use. One model took 57 seconds; the one I picked took 1.2 seconds. I also send fewer products in the prompt and turned off the model's "thinking" step for the chat.
- **Supabase paused my free database** after a week with no activity. A GitHub Actions job now calls the API every day.
- **Handwritten bills and Hinglish** like "baaki", "aaj", "pachas piece". These are handled in the prompt, plus the alias learning above.
- **Keeping rates private.** The public API and the chat never receive price or stock fields.

---

## Folder structure

```
ISI-Smart-Hub/
├── backend/
│   ├── app/          main.py, models, auth, AI reader, matcher, entries, reminders,
│   │                 reports, assistant, photo search, visual_index.json
│   └── scripts/      import products, create admin, build photo index, test AI / speed
├── frontend/
│   └── src/
│       ├── app/          home page, /products/[category], /admin pages
│       ├── components/   navbar, catalog, chat widget, footer, animations
│       └── lib/          site settings, SEO text, API helper
└── docs/screenshots/
```

---

## Running it on your computer

You need Python 3.11, Node.js, a PostgreSQL database (a free Supabase project works) and a Gemini API key.

**Backend**
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # on Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
```
Make a file `backend/.env` (don't commit it):
```
DATABASE_URL=postgresql+psycopg2://USER:PASSWORD@HOST:5432/postgres
JWT_SECRET=any-long-random-text
GEMINI_API_KEY=your-key
GEMINI_MODEL=model-for-bills
GEMINI_FALLBACK_MODEL=backup-model
ASSISTANT_MODEL=fast-model-for-chat
ASSISTANT_FALLBACK_MODEL=backup-chat-model
```
Then:
```bash
python -m scripts.import_products     # adds products from frontend/public/images/products
python -m scripts.create_admin        # owner login
python -m scripts.describe_products   # builds the photo search index
uvicorn app.main:app --reload         # API docs: http://127.0.0.1:8000/docs
```

**Frontend**
```bash
cd frontend
npm install
```
Make a file `frontend/.env.local`:
```
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
NEXT_PUBLIC_WHATSAPP_NUMBER=91XXXXXXXXXX
```
```bash
npm run dev     # http://localhost:3000
```

---

## Screenshots

| Home page | Ask ISI chat |
|---|---|
| ![Home page](docs/screenshots/home.png) | ![Ask ISI](docs/screenshots/ask-isi.png) |

| Smart entries | Reminders |
|---|---|
| ![Smart entries](docs/screenshots/smart-entries.png) | ![Reminders](docs/screenshots/reminders.png) |

| Reports | Category page |
|---|---|
| ![Reports](docs/screenshots/reports.png) | ![Category page](docs/screenshots/category.png) |

---

## What I want to add next
- About, Contact and FAQ pages, and our own domain (indiansiliconindustry.com)
- Saving the original bill photos with each entry
- Automatic daily WhatsApp summary for the owner

---

Made by **Kashish**, B.Tech CSE (AI & ML), Bennett University
[GitHub](https://github.com/kashishsaini25) · [LinkedIn](https://www.linkedin.com/in/kashish-s-) · Business Instagram: [@indian_silicon_industry](https://www.instagram.com/indian_silicon_industry/)