# ImageProcessor SaaS

A full-stack SaaS application that processes images using AI on Google Colab, with subscription-based access.

## Architecture

```
User ─── Next.js App ─── Google Drive ─── Google Colab
          │                  │                 │
          ├─ Upload image    ├─ input/         ├─ Auto-polls input/
          ├─ Create ZIP      │                 ├─ Processes images
          ├─ Push to Drive   ├─ output/        ├─ Saves to output/
          ├─ Poll output/    │                 │
          └─ Serve downloads ├─ processed/     └─ Moves ZIP to processed/
```

**Flow:**
1. User uploads an image via the web dashboard
2. Backend creates a ZIP file and uploads it to Google Drive `input/` folder
3. Google Colab notebook (running continuously) detects new ZIP files
4. Colab processes the image (enhance, resize, grayscale, edges, etc.)
5. Output files saved to `output/{jobId}/` on Google Drive
6. Web app polls for completed jobs, user downloads results

## Tech Stack

- **Frontend**: Next.js 14 (App Router), Tailwind CSS, React
- **Backend**: Next.js API Routes
- **Database**: SQLite via Prisma ORM
- **Auth**: NextAuth.js (Google OAuth + Email/Password)
- **Payments**: Stripe (subscriptions)
- **File Transfer**: Google Drive API (service account)
- **Processing**: Google Colab (Python + PIL)

## Subscription Plans

| Feature | Free | Pro ($19.99/mo) | Enterprise ($49.99/mo) |
|---------|------|-----------------|----------------------|
| Uploads/month | 5 | 100 | Unlimited |
| Max file size | 10 MB | 50 MB | 200 MB |
| Priority processing | No | Yes | Yes |
| Email support | No | Yes | Priority |
| API access | No | No | Yes |

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and fill in all values (see below for details).

### 3. Setup Database

```bash
npx prisma db push
```

### 4. Run Development Server

```bash
npm run dev
```

### 5. Setup Google Colab Worker

1. Open `colab/ImageProcessor_SaaS_Worker.ipynb` in Google Colab
2. Run all cells - it will mount your Google Drive and start processing
3. Keep the Colab notebook running (it auto-polls for new jobs)

## Configuration Details

### Google Service Account (for Drive API)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or use existing)
3. Enable **Google Drive API**
4. Create a **Service Account** under IAM & Admin
5. Create a key (JSON) and download it
6. Set `GOOGLE_SERVICE_ACCOUNT_KEY` to the JSON contents (single line)
7. Set `GOOGLE_DRIVE_SHARED_EMAIL` to the Google account email used in Colab
8. The app will automatically share the Drive folder with this email

### Google OAuth (for user sign-in)

1. In Google Cloud Console, go to **APIs & Services > Credentials**
2. Create an **OAuth 2.0 Client ID** (Web application)
3. Add authorized redirect: `http://localhost:3000/api/auth/callback/google`
4. Copy Client ID and Secret to `.env`

### Stripe (for payments)

1. Create a [Stripe account](https://stripe.com)
2. Get your **Secret Key** from the Stripe Dashboard
3. Create two Products/Prices:
   - Pro: $19.99/month (recurring)
   - Enterprise: $49.99/month (recurring)
4. Copy the Price IDs to `.env`
5. For webhooks, run:
   ```bash
   npm run stripe:listen
   ```
   Or configure a webhook endpoint in production pointing to `/api/stripe/webhook`

### NextAuth Secret

Generate a random secret:
```bash
openssl rand -base64 32
```

## Google Colab Processing

The Colab notebook (`colab/ImageProcessor_SaaS_Worker.ipynb`) processes images with these operations:

1. **Enhanced** - Brightness, contrast, and sharpness boost
2. **Thumbnail** - 400x400 resized version
3. **Grayscale** - Black and white conversion
4. **Blurred** - Gaussian blur effect
5. **Edge Detection** - Edge-detected version
6. **Upscaled 2x** - LANCZOS upscaling (for smaller images)

**To customize processing**, edit the `process_image()` function in the notebook. You can add ML models, custom filters, or any Python-based processing.

## Project Structure

```
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/  # NextAuth handler
│   │   │   ├── auth/register/       # User registration
│   │   │   ├── upload/              # Image upload + ZIP creation
│   │   │   ├── jobs/                # List & check job status
│   │   │   ├── download/[fileId]/   # Download processed files
│   │   │   └── stripe/              # Checkout + webhook
│   │   ├── dashboard/               # User dashboard
│   │   ├── login/                   # Sign in page
│   │   ├── register/                # Sign up page
│   │   ├── pricing/                 # Pricing page
│   │   └── page.tsx                 # Landing page
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── UploadForm.tsx
│   │   ├── JobList.tsx
│   │   └── PricingCards.tsx
│   ├── lib/
│   │   ├── auth.ts                  # NextAuth config
│   │   ├── db.ts                    # Prisma client
│   │   ├── gdrive.ts               # Google Drive API
│   │   ├── plans.ts                 # Subscription plan config
│   │   └── stripe.ts               # Stripe client
│   └── middleware.ts                # Auth middleware
├── prisma/schema.prisma             # Database schema
├── colab/                           # Google Colab notebook
│   └── ImageProcessor_SaaS_Worker.ipynb
├── .env.example
└── package.json
```

## Production Deployment

1. Deploy to Vercel, Railway, or similar
2. Switch SQLite to PostgreSQL (update `prisma/schema.prisma` datasource)
3. Configure production environment variables
4. Set up Stripe webhook endpoint in Stripe Dashboard
5. Keep Colab notebook running (or migrate processing to a cloud GPU server)
