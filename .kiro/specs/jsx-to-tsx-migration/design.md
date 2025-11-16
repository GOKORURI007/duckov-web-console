# Design Document

## Overview

This design outlines the systematic migration of the main application JSX components in the `frontend/src/components` directory to TypeScript (TSX). The migration will enhance type safety, improve developer experience, and maintain full backward compatibility while establishing a robust type system for the DuckovWebConsole frontend application.

The project currently has 12 main application component files that need to be migrated from JSX to TSX, along with creating comprehensive TypeScript interfaces and type definitions. The UI components in the `ui/` subdirectory will remain as JSX files.

## Architecture

### Migration Strategy

The migration follows a **focused approach**:

1. **Foundation Layer**: Create centralized type definitions in `src/types.d.ts`
2. **Application Components Layer**: Migrate main application components (12 files) from JSX to TSX
3. **Integration Layer**: Update imports and ensure seamless integration with existing UI components

### Type System Architecture

```
src/
├── types.d.ts                 # Central type definitions
├── components/
│   ├── ui/                   # UI components (remain as JSX)
│   │   ├── button.jsx        # Existing JSX UI components
│   │   ├── input.jsx
│   │   └── ...
│   ├── Header.tsx            # Migrated application components
│   ├── CommandInput.tsx
│   ├── AppearanceSettings.tsx
│   ├── CommandAutocomplete.tsx
│   ├── ConnectionConfig.tsx
│   ├── ConnectionStatus.tsx
│   ├── LanguageToggle.tsx
│   ├── LogDisplay.tsx
│   ├── LogItem.tsx
│   ├── LogExportDialog.tsx
│   ├── LogFilter.tsx
│   └── ThemeToggle.tsx
└── lib/
    └── utils.ts              # Already TypeScript
```

## Components and Interfaces

### Core Type Definitions (`src/types.d.ts`)

```typescript
// Common component props
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

// Connection related types
export interface ConnectionConfig {
  host: string;
  port: number;
  protocol: 'ws' | 'wss';
}

export interface ConnectionStatus {
  isConnected: boolean;
  lastConnected?: Date;
  error?: string;
}

// Log related types
export interface LogEntry {
  id: string;
  timestamp: Date;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  source?: string;
}

export interface LogFilter {
  text: string;
  levels: LogLevel[];
  dateRange?: {
    start: Date;
    end: Date;
  };
}

// Memory monitoring types
export interface MemoryInfo {
  usedMemory: number;
  totalMemory: number;
  memoryUsage: number;
}

// Command related types
export interface CommandSuggestion {
  command: string;
  description?: string;
  category?: string;
}

// Theme and appearance types
export interface ThemeConfig {
  mode: 'light' | 'dark' | 'system';
  primaryColor?: string;
  fontSize?: 'small' | 'medium' | 'large';
}

// Event handler types
export type EventHandler<T = void> = () => T;
export type EventHandlerWithParam<P, T = void> = (param: P) => T;
```

### UI Component Integration

Since UI components will remain as JSX files, we need to ensure proper TypeScript integration:

```typescript
// Type definitions for existing UI components
declare module '@/components/ui/button' {
  interface ButtonProps {
    variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
    size?: 'default' | 'sm' | 'lg' | 'icon';
    asChild?: boolean;
    className?: string;
  }
  export const Button: React.FC<ButtonProps>;
}

declare module '@/components/ui/input' {
  interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    className?: string;
  }
  export const Input: React.FC<InputProps>;
}
```

### Application Component Type Patterns

#### Header Component Types
```typescript
interface HeaderProps {
  isConnected: boolean;
  isDarkTheme: boolean;
  memoryInfo?: MemoryInfo;
  isHighMemoryUsage: boolean;
  showSettingsMenu: boolean;
  onConnectionConfig: EventHandler;
  onToggleTheme: EventHandler;
  onToggleSettingsMenu: EventHandler;
  onExportLogs: EventHandler;
  onClearLogs: EventHandler;
  onClearMemory: EventHandler;
  onHelp: EventHandler;
  onAbout: EventHandler;
  onConnectionConfigClick: EventHandler;
  onAppearanceSettings: EventHandler;
  settingsMenuRef: React.RefObject<HTMLDivElement>;
}
```

#### CommandInput Component Types
```typescript
interface CommandInputProps {
  command: string;
  setCommand: (command: string) => void;
  ghostText?: string;
  handleCommandChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleCommandKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  handleCommand: EventHandler;
  commandInputRef: React.RefObject<HTMLInputElement>;
}
```

## Data Models

### Type Definition Structure

1. **Base Types**: Common interfaces used across multiple components
2. **Component Props**: Specific prop interfaces for each component
3. **Event Types**: Typed event handlers and callbacks
4. **External Library Types**: Type augmentations for third-party libraries
5. **Utility Types**: Helper types for common patterns

### External Library Type Integration

```typescript
// Radix UI component type extensions
declare module '@radix-ui/react-slot' {
  export interface SlotProps extends React.HTMLAttributes<HTMLElement> {
    asChild?: boolean;
  }
}

// Lucide React icon type extensions
declare module 'lucide-react' {
  export interface IconProps extends React.SVGProps<SVGSVGElement> {
    size?: number | string;
  }
}
```

## Error Handling

### TypeScript Configuration Strategy

The current `tsconfig.json` is configured for gradual migration:
- `allowJs: true` - Allows JS/JSX files during transition
- `strict: false` - Gradual strictness adoption
- `noImplicitAny: false` - Allows implicit any during migration

### Migration Error Prevention

1. **Incremental Typing**: Start with basic prop types, gradually add strictness
2. **Fallback Types**: Use union types with `any` as fallback during transition
3. **Optional Props**: Mark complex props as optional initially
4. **Type Assertions**: Use type assertions sparingly for complex external library integrations

### Runtime Error Handling

```typescript
// Type guards for runtime validation
export function isLogEntry(obj: any): obj is LogEntry {
  return obj && typeof obj.id === 'string' && obj.timestamp instanceof Date;
}

// Error boundary types
export interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}
```

## Testing Strategy

### Type Testing Approach

1. **Compilation Tests**: Ensure all components compile without TypeScript errors
2. **Prop Validation**: Test that component props are properly typed
3. **Event Handler Tests**: Verify event handlers have correct signatures
4. **Integration Tests**: Test component interactions with proper types

### Testing Tools Integration

```typescript
// Jest type testing utilities
import { render, screen } from '@testing-library/react';
import { ComponentProps } from 'react';

type ButtonProps = ComponentProps<typeof Button>;

// Type-safe component testing
const renderButton = (props: Partial<ButtonProps> = {}) => {
  return render(<Button {...props} />);
};
```

### Migration Validation

1. **Build Verification**: Ensure `pnpm run build` succeeds after each component migration
2. **Type Check**: Run `pnpm run type-check` to verify TypeScript compliance
3. **Lint Verification**: Ensure `pnpm run lint` passes with TypeScript rules
4. **Runtime Testing**: Verify all components render and function correctly

## Implementation Phases

### Phase 1: Foundation Setup
- Create `src/types.d.ts` with core type definitions
- Set up TypeScript-specific utilities and helpers

### Phase 2: Application Components Migration  
- Migrate all 12 main application components from `.jsx` to `.tsx`
- Add comprehensive prop interfaces for application logic
- Handle i18n, WebSocket, and custom hook type integrations

### Phase 3: Integration and Optimization
- Update all import statements to use `.tsx` extensions where needed
- Optimize type definitions and remove redundancies
- Enable stricter TypeScript settings gradually

## Migration Benefits

1. **Type Safety**: Catch errors at compile time instead of runtime
2. **Developer Experience**: Better IDE support with autocomplete and refactoring
3. **Documentation**: Types serve as living documentation for component APIs
4. **Maintainability**: Easier to refactor and modify components safely
5. **Team Collaboration**: Clear contracts between component interfaces