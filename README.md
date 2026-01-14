# War Track Dashboard

Modern, interactive data dashboard for visualizing war equipment and systems data from the War Track Dashboard API.

## Features

- 📊 **Interactive Plots**: Create and customize plots with drag-and-drop data points
- 📈 **Multiple Chart Types**: Line, Bar, Area, and Scatter charts
- 🔬 **Technical Analysis**: Moving average, derivative, variance, standard deviation, cumulative sum, and percentage change
- 🎨 **Modern UI**: Minimal, clean design with TailwindCSS
- 🔄 **Real-time Data**: Fetches data from the War Track Dashboard API
- 📱 **Responsive**: Works on desktop and tablet devices

## Tech Stack

- **React 18** with TypeScript
- **TailwindCSS** for styling
- **Recharts** for data visualization
- **@dnd-kit** for drag-and-drop functionality
- **Vite** for fast development and building
- **Node.js 22**

## Prerequisites

- Node.js 22 or higher
- npm, yarn, or pnpm
- Docker and Docker Compose (for containerized deployment)

## Installation

```bash
# Install dependencies
npm install

# Or with yarn
yarn install

# Or with pnpm
pnpm install
```

## Development

```bash
# Start development server
npm run dev

# The dashboard will be available at http://localhost:3000
# Make sure the API is running at http://localhost:8000
```

## Building

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## Docker

### Development with Docker Compose

```bash
# Start all services (dashboard, API, and database)
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

The dashboard will be available at `http://localhost:3000` and the API at `http://localhost:8000`.

### Building Docker Image

```bash
# Build the Docker image
docker build -t wat-dashboard .

# Run the container
docker run -p 3000:80 wat-dashboard
```

## Usage

1. **Select Data Points**: Use the left sidebar to browse available equipment and system data points
2. **Filter by Country**: Toggle between Ukraine and Russia data
3. **Add to Plot**: Click on a data point or drag it to the plot area
4. **Customize Plot**:
   - Change plot type (Line, Bar, Area, Scatter)
   - Apply technical analysis (Moving Average, Derivative, Variance, etc.)
   - Adjust analysis parameters (window size for moving averages)
5. **Multiple Plots**: Create multiple plots to compare different data points

## Technical Analysis Tools

- **Moving Average**: Smooth out data with a rolling average
- **Derivative**: Calculate rate of change
- **Variance**: Measure data dispersion
- **Standard Deviation**: Measure data spread
- **Cumulative Sum**: Track running totals
- **Percentage Change**: Calculate percentage differences

## Code Quality

```bash
# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format

# Check formatting
npm run format:check

# Type check
npm run type-check
```

## Pre-commit Hooks

This project uses pre-commit hooks to ensure code quality. Install them with:

```bash
pip install pre-commit
pre-commit install
```

## CI/CD

The project includes GitHub Actions workflows for:
- Linting and formatting checks
- Type checking
- Building the application
- Docker image building

## Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:8000
```

## Project Structure

```
wat-dashboard/
├── src/
│   ├── components/      # React components
│   │   ├── Dashboard.tsx
│   │   ├── Sidebar.tsx
│   │   └── PlotArea.tsx
│   ├── services/        # API service
│   │   └── api.ts
│   ├── types/           # TypeScript types
│   │   └── plot.ts
│   ├── utils/           # Utility functions
│   │   └── analysis.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── .github/              # GitHub Actions workflows
├── Dockerfile
├── docker-compose.yml
└── package.json
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Ensure code passes linting and type checking
5. Commit your changes (following Conventional Commits)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## License

MIT License
