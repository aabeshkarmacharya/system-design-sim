# React Flow Application

A modern React application built with TypeScript, React Flow, and Zustand for state management.

## 🚀 Features

- **React Flow Integration**: Interactive node-based workflow visualization using [@xyflow/react](https://reactflow.dev/)
- **State Management**: Global state management with [Zustand](https://zustand-demo.pmnd.rs/)
- **TypeScript**: Full type safety and enhanced developer experience
- **Modern Tooling**: Vite for fast development and optimized builds
- **Testing**: Comprehensive testing setup with Vitest and React Testing Library
- **Web Workers**: Multi-threaded processing with Comlink
- **IndexedDB Support**: Client-side data persistence with fake-indexeddb for testing

## 📋 Prerequisites

- Node.js (LTS version recommended)
- npm (comes with Node.js)

## 🛠️ Installation

1. Clone the repository:
    `bash git clone <repository-url> cd <project-directory>`
2. Install dependencies:
    `bash npm install`

## 🏃 Getting Started

### Development Server

Start the development server with hot module replacement:
`bash npm run dev`

The application will be available at `http://localhost:5173` (or another port if 5173 is busy).

### Build for Production

Create an optimized production build:
`bash npm run build`

The built files will be in the `dist` directory.

### Preview Production Build

Preview the production build locally:

```bash
npm run preview
```

## Testing
Run the test suite:
`npm test`

