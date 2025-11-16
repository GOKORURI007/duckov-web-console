# Design Document

## Overview

This design outlines the refactoring strategy for migrating the DuckovWebConsole frontend from React hooks-based state management to Zustand stores. The current architecture uses multiple custom hooks with local state and prop drilling, which will be replaced with centralized Zustand stores that provide direct access to state and actions across components.

## Architecture

### Current State Management Issues

The current implementation has several architectural challenges:

1. **Prop Drilling**: The main `Index.tsx` component manages 20+ state variables and passes them down through multiple component layers
2. **Scattered State Logic**: State management is distributed across multiple hooks (`useLogManager`, `useWebSocket`, `useCommandHistory`, etc.)
3. **Complex Component Interfaces**: Components receive many props that are only used to pass state down to child components
4. **Tight Coupling**: Components are tightly coupled to specific state structures and callback patterns

### Target Zustand Architecture

The new architecture will use multiple specialized Zustand stores:

```
┌─────────────────────────────────────────────────────────────┐
│                    Component Layer                          │
├─────────────────────────────────────────────────────────────┤
│  App.tsx → Index.tsx → Header/LogDisplay/CommandInput      │
│           ↓ (direct store access, no prop drilling)        │
├─────────────────────────────────────────────────────────────┤
│                    Zustand Stores                          │
├─────────────────────────────────────────────────────────────┤
│  LogStore  │  WebSocketStore  │  SettingsStore  │  etc.    │
├─────────────────────────────────────────────────────────────┤
│                    Utilities & Services                    │
└─────────────────────────────────────────────────────────────┘
```

## Components and Interfaces

### 1. Log Management Store (`useLogStore`)

**Purpose**: Centralize all log-related state and operations

**State Structure**:
```typescript
interface LogStore {
  // State
  logs: LogEntry[];
  isAutoScroll: boolean;
  maxLogs: number;
  
  // Filter State
  filterText: string;
  useRegex: boolean;
  caseSensitive: boolean;
  matchWholeWord: boolean;
  selectedLevels: LogLevel[];
  quickFilters: string[];
  
  // Actions
  addLog: (content: string, type?: LogLevel | string) => void;
  addLogsBatch: (entries: BatchLogEntry[]) => void;
  clearLogs: () => void;
  setFilterText: (text: string) => void;
  setUseRegex: (useRegex: boolean) => void;
  setCaseSensitive: (sensitive: boolean) => void;
  setSelectedLevels: (levels: LogLevel[]) => void;
  toggleLogLevel: (level: LogLevel) => void;
  addQuickFilter: (filter: string) => void;
  removeQuickFilter: (filter: string) => void;
  
  // Computed
  filteredLogs: LogEntry[];
  
  // Scroll Management
  setAutoScroll: (autoScroll: boolean) => void;
  toggleAutoScroll: () => void;
}
```

**Migration Strategy**:
- Consolidate `useLogManager` and `useLogFilter` logic
- Move all filter-related state from `Index.tsx`
- Implement computed `filteredLogs` using Zustand's built-in selectors
- Preserve existing scroll behavior and performance optimizations

### 2. WebSocket Store (`useWebSocketStore`)

**Purpose**: Manage WebSocket connection state and messaging

**State Structure**:
```typescript
interface WebSocketStore {
  // Connection State
  isConnected: boolean;
  wsUrl: string;
  lastMessage: string | null;
  connectionAttempts: number;
  
  // Actions
  connect: () => void;
  disconnect: () => void;
  reconnect: () => void;
  sendMessage: (message: string) => boolean;
  setUrl: (url: string) => void;
  
  // Internal
  ws: WebSocket | null;
  messageQueue: string[];
  isProcessing: boolean;
}
```

**Integration Points**:
- Automatically add received messages to LogStore
- Maintain existing message queuing and processing logic
- Preserve auto-reconnection behavior

### 3. Command Store (`useCommandStore`)

**Purpose**: Manage command input, history, and autocomplete

**State Structure**:
```typescript
interface CommandStore {
  // Input State
  currentInput: string;
  ghostText: string;
  
  // History State
  commandHistory: string[];
  historyIndex: number;
  pendingInput: string;
  
  // Actions
  setCurrentInput: (input: string) => void;
  addCommand: (command: string) => void;
  getPreviousCommand: () => string;
  getNextCommand: () => string;
  findMatchingCommand: (input: string) => void;
  acceptAutocomplete: () => string;
  clearInput: () => void;
  
  // Command Execution
  executeCommand: (command: string) => void;
}
```

**Integration Points**:
- Connect with WebSocketStore for sending commands
- Connect with LogStore for adding command logs
- Handle special commands (testui, testlog, stoptest) internally

### 4. Settings Store (`useSettingsStore`)

**Purpose**: Manage application settings and UI preferences

**State Structure**:
```typescript
interface SettingsStore {
  // Theme & Appearance
  isDarkTheme: boolean;
  
  // UI State
  isExportDialogOpen: boolean;
  isConnectionConfigOpen: boolean;
  isAppearanceSettingsOpen: boolean;
  showSettingsMenu: boolean;
  showQuickFilters: boolean;
  
  // Actions
  toggleTheme: () => void;
  setDarkTheme: (isDark: boolean) => void;
  openExportDialog: () => void;
  closeExportDialog: () => void;
  openConnectionConfig: () => void;
  closeConnectionConfig: () => void;
  openAppearanceSettings: () => void;
  closeAppearanceSettings: () => void;
  toggleSettingsMenu: () => void;
  setShowQuickFilters: (show: boolean) => void;
}
```

### 5. Performance Store (`usePerformanceStore`)

**Purpose**: Monitor and manage performance metrics

**State Structure**:
```typescript
interface PerformanceStore {
  // Memory State
  memoryInfo: MemoryCheckResult | null;
  isMonitoring: boolean;
  isHighMemoryUsage: boolean;
  
  // Actions
  startMonitoring: () => void;
  stopMonitoring: () => void;
  getCurrentMemoryUsage: () => Promise<MemoryCheckResult>;
  clearMemory: () => void;
  
  // Internal
  monitoringInterval: NodeJS.Timeout | null;
}
```

## Data Models

### Store Integration Patterns

**Cross-Store Communication**:
```typescript
// Example: WebSocket message handling
const useWebSocketStore = create<WebSocketStore>((set, get) => ({
  // ... other state
  
  handleMessage: (message: string) => {
    // Update WebSocket state
    set({ lastMessage: message });
    
    // Add to logs via LogStore
    useLogStore.getState().addLog(message);
  }
}));
```

**Computed Values with Selectors**:
```typescript
// Efficient filtered logs computation
const useFilteredLogs = () => {
  return useLogStore(state => {
    const { logs, filterText, selectedLevels, useRegex, caseSensitive } = state;
    
    if (!filterText.trim() && selectedLevels.length === 4) return logs;
    
    return logs.filter(log => {
      // Filter logic here
    });
  });
};
```

### Type Definitions

**Enhanced Store Types**:
```typescript
// Store action types for better type safety
type LogActions = {
  addLog: (content: string, type?: LogLevel | string) => void;
  clearLogs: () => void;
  // ... other actions
};

type LogState = {
  logs: LogEntry[];
  isAutoScroll: boolean;
  // ... other state
};

type LogStore = LogState & LogActions;
```

## Error Handling

### Store-Level Error Management

1. **WebSocket Errors**: Handle connection failures and retry logic within the store
2. **Filter Errors**: Catch regex compilation errors in the LogStore
3. **Performance Errors**: Handle cases where performance API is unavailable
4. **Command Errors**: Manage command execution failures in CommandStore

### Error Boundaries Integration

- Maintain existing error boundaries
- Add store-specific error states where appropriate
- Ensure errors don't break the entire application state

## Testing Strategy

### Store Testing

1. **Unit Tests**: Test individual store actions and state updates
2. **Integration Tests**: Test cross-store communication
3. **Performance Tests**: Ensure no performance regressions with Zustand

### Migration Testing

1. **Feature Parity**: Ensure all existing functionality works identically
2. **Component Simplification**: Verify component interfaces are simplified
3. **State Persistence**: Test that state behaves consistently across re-renders

## Implementation Phases

### Phase 1: Core Stores Setup
- Create basic store structure for LogStore and WebSocketStore
- Implement essential actions without breaking existing functionality
- Set up TypeScript types and interfaces

### Phase 2: Component Migration
- Migrate `LogDisplay` and `LogFilterInput` components to use LogStore
- Update `Header` component to use WebSocketStore and SettingsStore
- Simplify component prop interfaces

### Phase 3: Advanced Features
- Implement CommandStore with history and autocomplete
- Add PerformanceStore integration
- Migrate remaining UI state to SettingsStore

### Phase 4: Optimization & Cleanup
- Remove unused hooks and prop drilling
- Optimize store selectors for performance
- Add comprehensive error handling
- Final testing and validation

### Phase 5: Documentation & Polish
- Update component documentation
- Add store usage examples
- Performance optimization and final cleanup

## Performance Considerations

### Zustand Optimizations

1. **Selective Subscriptions**: Use specific selectors to prevent unnecessary re-renders
2. **Computed Values**: Implement memoized computed properties for expensive operations
3. **Batch Updates**: Group related state updates to minimize re-renders
4. **Store Splitting**: Keep stores focused and avoid monolithic state structures

### Memory Management

- Maintain existing log limiting functionality
- Implement proper cleanup for store subscriptions
- Preserve performance monitoring capabilities

This design ensures a smooth migration from the current hook-based architecture to a more maintainable Zustand-based state management system while preserving all existing functionality and improving developer experience.