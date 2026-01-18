# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an IoT Device Management Portal built with Next.js 16, designed to monitor and manage 12 IoT projects across China. It features an AI-powered assistant using CopilotKit for natural language interactions with IoT data.

## Development Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Technology Stack

- **Framework**: Next.js 16 with App Router (React 19)
- **UI Components**: shadcn/ui (Radix UI primitives) with Tailwind CSS v4
- **State Management**: Zustand (client state) + TanStack Query (server state)
- **AI Integration**: CopilotKit + Anthropic AI SDK
- **Visualization**: Recharts (charts), React-Leaflet (maps)
- **Icons**: Lucide React

## Architecture

### Directory Structure

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx          # Root layout (server component)
│   ├── layout-client.tsx   # Client-side layout with providers
│   ├── api/copilotkit/     # CopilotKit runtime API route
│   ├── overview/           # Dashboard page
│   ├── alarms/             # Alarms management page
│   ├── workorders/         # Work orders page
│   └── projects/           # Projects list page
├── components/
│   ├── ai/                 # CopilotKit integration
│   │   └── actions/        # Client-side action hooks for AI
│   ├── layout/             # Header, navigation components
│   ├── providers/          # StoreProvider, QueryProvider
│   └── ui/                 # shadcn/ui components
├── lib/
│   ├── ai/
│   │   ├── actions.ts      # Core action implementations (queryData, manageAlarm, etc.)
│   │   └── prompts.ts      # System prompt and data model descriptions
│   ├── mock/               # Mock data service (simulates 300ms network delay)
│   ├── store/              # Zustand store with data models
│   └── utils.ts            # Utility functions (cn for class merging)
```

### State Management Pattern

The app uses a hybrid state approach:

1. **Zustand Store** ([src/lib/store/index.ts](src/lib/store/index.ts)): Global client state holding:
   - `projects`, `alarms`, `workOrders`, `overviewData` arrays
   - `selectedProjectId` for current project selection
   - Actions: `refreshData()`, `navigateToProject()`, `setAlarms()`, `setWorkOrders()`, `setProjects()`

2. **TanStack Query**: For server state (not yet fully utilized, architecture ready)

3. **Mock Data Service**: Simulates real API calls with 300ms delays in [src/lib/mock/](src/lib/mock/)

### AI Integration (CopilotKit)

CopilotKit enables natural language interactions with IoT data. The architecture splits concerns:

**Server-Side** ([src/app/api/copilotkit/route.ts](src/app/api/copilotkit/route.ts)):
- Edge runtime endpoint handling chat messages
- Uses `CopilotRuntime` with Vercel AI SDK integration

**Client-Side Actions** ([src/components/ai/actions/](src/components/ai/actions/)):
- Each action is a custom hook wrapping `useCopilotAction`
- Reads from Zustand store, passes data to core action logic
- `useQueryData()` - Query/filter data
- `useManageAlarm()` - Create/acknowledge/resolve alarms
- `useManageWorkOrder()` - Create/update/assign work orders
- `useNavigateTo()` - Navigate between pages

**Core Action Logic** ([src/lib/ai/actions.ts](src/lib/ai/actions.ts)):
- Pure TypeScript functions implementing actual business logic
- Parse natural language queries, filter data, perform operations
- Returns typed results with success/status messages

**System Prompt** ([src/lib/ai/prompts.ts](src/lib/ai/prompts.ts)):
- Defines data models, available actions, guidelines
- Confirms write operations, executes reads directly
- Always responds in Chinese

### Data Models

All types defined in [src/lib/store/index.ts](src/lib/store/index.ts):

- `Project`: IoT project with status, device count, online rate, energy usage, geo-coordinates
- `Alarm`: device alarms with level (critical/warning/info), status (active/acknowledged/resolved)
- `WorkOrder`: tasks with priority, assignee, due dates, related alarms
- `OverviewData`: dashboard aggregates (totals, distributions, anomalies)

### Client/Server Component Separation

[src/app/layout-client.tsx](src/app/layout-client.tsx) handles client-side providers:
1. `StoreProvider` - Zustand context
2. `QueryProvider` - TanStack Query client
3. `CopilotProvider` - Registers AI actions and renders CopilotSidebar/CopilotButton

[src/app/layout.tsx](src/app/layout.tsx) is the root server layout that wraps `RootLayoutClient`.

### Available Routes

- `/overview` - Global dashboard with metrics, charts, map visualization
- `/projects` - Project list with status, devices, online rates
- `/alarms` - Alarm management with filters (level, status, project)
- `/workorders` - Work order management with filters (status, priority, assignee)

### UI Theme

Energy green color scheme with cyberpunk industrial aesthetic, glassmorphism effects, dark mode support. Tailwind CSS v4 with custom theme configuration.

## Working with AI Actions

To add a new AI action:

1. Implement core logic in [src/lib/ai/actions.ts](src/lib/ai/actions.ts)
2. Create client hook in [src/components/ai/actions/](src/components/ai/actions/)
3. Register in [src/app/layout-client.tsx](src/app/layout-client.tsx)
4. Document in [src/lib/ai/prompts.ts](src/lib/ai/prompts.ts)

## Mock Data

The mock service in [src/lib/mock/](src/lib/mock/) generates realistic IoT scenarios:
- 12 projects distributed across China
- Various alarm levels and statuses
- Work orders with different priorities
- Simulates 300ms network delay for realistic behavior

## Adding New Pages

Pages in `src/app/` follow standard Next.js App Router patterns:
- Create server component for content
- Use client components for interactivity
- Access Zustand store via `useStore()` hook
- Use TanStack Query for data fetching when connecting to real APIs
