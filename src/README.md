# Admin Panel

A React + TypeScript admin application for managing datasets, chat interactions, WhatsApp integration, and API keys.

## Features

- **Datasets Management**: Upload documents, manage datasets with full-text search
- **Chat Interface**: Chat with your documents using AI with RAG (Retrieval Augmented Generation)
- **WhatsApp Integration**: Connect WhatsApp numbers to datasets for automated responses
- **API Keys Management**: Create and manage API keys for programmatic access
- **Settings**: User preferences, theme switching, and account management
- **Dark Mode**: Built-in dark/light theme support

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **State Management**: Zustand
- **Data Fetching**: React Query (TanStack Query)
- **Routing**: React Router
- **Icons**: Lucide React
- **Notifications**: Sonner

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy the environment file:
   ```bash
   cp .env.example .env
   ```

4. Update the environment variables in `.env`:
   ```env
   VITE_API_BASE_URL=http://localhost:8000/api/v1
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Environment Variables

- `VITE_API_BASE_URL`: Base URL for your backend API

## API Integration

The app expects a backend API with the following endpoints:

### Datasets
- `GET /datasets` - List datasets
- `POST /datasets` - Create dataset
- `POST /datasets/{id}/ingest` - Upload files
- `DELETE /datasets/{id}` - Delete dataset

### Chat
- `POST /chat` - Send chat message with RAG

### WhatsApp Bots
- `GET /bots` - List WhatsApp bots
- `POST /bots` - Create WhatsApp bot
- `POST /bots/map-number` - Map number to dataset

### API Keys
- `GET /apikeys` - List API keys
- `POST /apikeys` - Create API key
- `DELETE /apikeys/{id}` - Delete API key

## Project Structure

```
├── components/          # Reusable React components
│   ├── layout/         # Layout components (Sidebar, TopBar, etc.)
│   └── ui/             # shadcn/ui components
├── lib/                # Utilities and configuration
│   ├── api.ts          # API client
│   └── store.ts        # Zustand stores
├── pages/              # Page components
├── styles/             # Global CSS and Tailwind config
├── types/              # TypeScript type definitions
└── src/                # Entry point
```

## Building for Production

```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

## Development

- The app uses React Query for data fetching and caching
- State management is handled by Zustand stores
- All components are built with shadcn/ui for consistency
- Dark mode is supported and persisted across sessions
- The API client includes automatic error handling and authentication

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request