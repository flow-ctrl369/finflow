# FinanceFlow

FinanceFlow is a personal finance dashboard for tracking recurring income and expenses, monitoring category budgets, and following progress toward savings goals. It includes a responsive interface and tools to export or import finance data.

## Features

- **Dashboard:** See income and expense summaries, spending by category, savings progress, and budget alerts.
- **Recurring payments:** Add, edit, delete, search, and filter income and expenses by type or category. Supported intervals are daily, weekly, monthly, and yearly.
- **Savings goals:** Set target amounts, associate income with goals, and review goal progress and status.
- **Budgets:** Set monthly spending limits by category and see how spending compares with each limit.
- **Data tools:** Export finance data to JSON, import an export, or restore the sample data.
- **Preferences:** Switch between light and dark themes.

## Tech stack

- Next.js App Router and React
- TypeScript and Tailwind CSS
- Recharts for dashboard charts

## Getting started

### Prerequisites

- Node.js and npm

### 1. Install dependencies

```bash
npm install
```

### 2. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## Application routes

| Route | Description |
| --- | --- |
| `/` | Finance dashboard |
| `/payments` | Manage recurring income and expenses |
| `/goals` | Manage savings goals |
| `/budgets` | Manage category budgets |
| `/settings` | Theme and finance-data import/export/reset settings |

## Data and persistence

Finance payments, goals, and budgets are stored in the browser's `localStorage` under the `finance-tracker-data` key. They are specific to that browser and device and are not synchronized across devices. Use the Settings page to export a JSON backup before clearing browser data or switching devices.

The app loads sample finance data on first use in a browser. The Settings page can restore that sample data at any time.

## Project structure

```text
app/          Next.js routes and pages
components/   Dashboard, finance forms/cards, navigation, and UI components
hooks/        Shared React hooks
lib/          Finance store, types, and utilities
public/       App icons, manifest, and static assets
```

## Deployment

Deploy as a Next.js application. Finance records remain in each user's browser and can be exported from the Settings page.
