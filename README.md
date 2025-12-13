# Steam Backlogs

A modern web application to visualize, analyze, and conquer your Steam library. Built with Next.js 16, React 19, and Tailwind CSS 4.

## Features

### Library Analytics
- **Comprehensive Statistics**: View total games, playtime hours, played vs. unplayed games, and completion rates
- **Genre Analysis**: Track genre diversity and playtime distribution across your library
- **Price Analytics**: See the value of your game collection with price data integration
- **Interactive Charts**: Drill down into specific games by genre, playtime, or other metrics using Recharts

### Game Discovery
- **Library Mode**: Explore games from your personal Steam library
- **Wishlist Mode**: Browse and discover games from your Steam wishlist
- **Game Details**: View comprehensive information including descriptions, media, system requirements, and achievements
- **Most Played**: See currently popular games on Steam

### AI-Powered Recommendations
- **Personalized Suggestions**: Get AI-generated game recommendations based on your library
- **Mood Filtering**: Filter recommendations by gaming mood (relaxed, competitive, story-driven, etc.)
- **Type Filtering**: Filter by game type or genre preferences
- **Smart Caching**: Recommendations are cached to minimize API usage

### Wishlist Discounts
- Track discounts on games in your Steam wishlist
- View current sale prices and discount percentages

### Profile Features
- **Gaming Card**: Generate a shareable SVG stats card for your Steam profile
- **Profile Customization**: Support for Steam profile items and equipped backgrounds
- **Recent Searches**: Quick access to recently searched Steam profiles

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org) with App Router
- **UI**: React 19, [Base UI Components](https://base-ui.com), [Lucide Icons](https://lucide.dev)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Charts**: [Recharts](https://recharts.org)
- **Database**: [Turso](https://turso.tech) (LibSQL) for caching and recent searches
- **AI**: [OpenRouter AI SDK](https://openrouter.ai) for game recommendations

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm (recommended) or npm

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/steam-backlogs.git
cd steam-backlogs
```

2. Install dependencies:
```bash
pnpm install
```

3. Create a `.env.local` file with the required variables (see Environment Variables section)

4. Run the development server:
```bash
pnpm dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Environment Variables

Create a `.env.local` file in the project root:

```bash
# Turso Database (required for caching and recent searches)
TURSO_DATABASE_URL=libsql://your-database.turso.io
TURSO_AUTH_TOKEN=your_turso_auth_token

# OpenRouter AI (required for game recommendations)
OPENROUTER_API_KEY=your_openrouter_api_key
```

You can get Turso credentials from the [Turso Dashboard](https://turso.tech/app).

> **Note**: Steam API credentials (API Key and Access Token) are stored securely in HTTP-only cookies via the Profile settings page, not in environment variables. This allows each user to use their own Steam credentials.

## Project Structure

```
steam-backlogs/
  app/                    # Next.js App Router pages
    api/                  # API routes (recommendations, wishlist, most-played, etc.)
    discovery/            # Game discovery page
    game/[appid]/         # Individual game details page
    most-played/          # Steam most played games page
    profile/              # Profile and settings pages
      [steamId]/          # User profile with games library
        analytics/        # Library analytics page
  components/             # React components
    analytics/            # Analytics-specific components
    discovery/            # Discovery page components
    home/                 # Homepage components
    skeletons/            # Loading skeleton components
  lib/                    # Utility functions and helpers
  public/                 # Static assets
```

## Scripts

```bash
pnpm dev      # Start development server
pnpm build    # Build for production
pnpm start    # Start production server
pnpm lint     # Run ESLint
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the [MIT License](LICENSE).
