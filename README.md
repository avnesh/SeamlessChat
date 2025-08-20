# SeamlessChat

A powerful multi-LLM chat platform inspired by ChatGPT, designed to provide seamless AI conversations with intelligent failover between multiple providers.

## Features

### Core Functionality
- **Multi-LLM Support**: Integrates with Claude (Anthropic), GPT-4o (OpenAI), and Llama 3.1 (Groq)
- **Intelligent Failover**: Automatically switches between providers when one fails
- **Real-time Streaming**: Server-sent events for smooth, real-time responses
- **Conversation Management**: Create, save, and manage multiple chat conversations
- **Modern UI**: Clean, responsive ChatGPT-like interface with dark/light themes

### User Features
- User registration and authentication
- Persistent conversation history
- Collapsible sidebar for easy navigation
- Real-time message streaming with typing indicators
- Conversation deletion and management

### Admin Panel
- User monitoring and management
- AI provider configuration and health monitoring
- System statistics and usage analytics
- API key management with encrypted storage
- Admin role-based access control

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Radix UI** for accessible components
- **TanStack Query** for data fetching
- **Wouter** for routing

### Backend
- **Express.js** with TypeScript
- **PostgreSQL** with Neon serverless
- **Drizzle ORM** for database management
- **Server-Sent Events** for real-time streaming
- Session-based authentication

### AI Providers
- **Anthropic Claude** (Claude Sonnet 4)
- **OpenAI** (GPT-4o)
- **Groq** (Llama 3.1-70B Versatile)

## Installation

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL database (or Neon account)
- API keys for at least one AI provider

### Setup

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/seamlesschat.git
cd seamlesschat
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**

Create a `.env` file in the root directory:
```env
# Database
DATABASE_URL=postgresql://user:password@host:5432/dbname

# AI Provider API Keys
OPENAI_API_KEY=your_openai_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key
GROQ_API_KEY=your_groq_api_key

# Server
PORT=5000
```

4. **Set up the database**
```bash
npm run db:push
```

5. **Start the development server**
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

## Usage

### Getting Started
1. Navigate to the application and create an account
2. Log in with your credentials
3. Start a new conversation by clicking "New Chat"
4. Type your message and watch as the AI responds in real-time
5. Your conversations are automatically saved

### Admin Access
Admin users can access the admin panel at `/admin` to:
- Monitor user activity
- Configure AI providers
- View system statistics
- Manage user permissions

To grant admin access, an existing admin must promote a user through the admin panel.

## Project Structure

```
seamlesschat/
├── client/                 # Frontend React application
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── hooks/         # Custom React hooks
│       ├── pages/         # Route components
│       └── lib/           # Utilities and configurations
├── server/                # Backend Express application
│   ├── services/         # Business logic
│   ├── routes.ts        # API endpoints
│   ├── db.ts           # Database connection
│   └── storage.ts      # Data access layer
├── shared/               # Shared types and schemas
└── db/                  # Database schema and migrations
```

## API Endpoints

### Authentication
- `GET /api/auth/user` - Get current user information

### Chat
- `GET /api/conversations` - List user conversations
- `POST /api/conversations` - Create new conversation
- `GET /api/conversations/:id` - Get conversation details
- `POST /api/chat/:conversationId` - Send message (SSE streaming)
- `DELETE /api/conversations/:id` - Delete conversation

### Admin (requires admin role)
- `GET /api/admin/users` - List all users
- `GET /api/admin/user-chats/:userId` - Get user's conversations
- `PATCH /api/admin/users/:id/admin` - Toggle admin status
- `GET /api/providers` - List AI providers
- `POST /api/admin/providers` - Create/update providers

## Development

### Available Scripts

- `npm run dev` - Start development server with hot reloading
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run db:push` - Push database schema changes
- `npm run check` - Run TypeScript type checking

### Environment Setup

For local development, ensure you have:
1. A PostgreSQL database running locally or a Neon account
2. At least one AI provider API key
3. Node.js 18 or higher installed

## Deployment

The application is configured for easy deployment:

1. **Build the application**
```bash
npm run build
```

2. **Set production environment variables**
Ensure all required environment variables are set in your production environment.

3. **Start the server**
```bash
npm run start
```

### Deployment Platforms

The application is compatible with:
- Replit
- Heroku
- Vercel
- Railway
- Any Node.js hosting platform

## Features Roadmap

- [ ] Email verification system
- [ ] Password reset functionality
- [ ] Subscription/billing system
- [ ] Export chat functionality
- [ ] Advanced search through chat history
- [ ] Rate limiting implementation
- [ ] Multi-language support
- [ ] Voice input/output
- [ ] File upload support
- [ ] Custom AI model fine-tuning

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Inspired by ChatGPT's user interface
- Built with modern web technologies
- Powered by leading AI providers

## Support

For issues, questions, or suggestions, please open an issue on GitHub or contact the maintainers.

---

**SeamlessChat** - Seamless AI conversations with intelligent failover