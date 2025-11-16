# Design Document

## Overview

This design outlines the migration strategy for converting five JavaScript hook files to TypeScript while maintaining backward compatibility and improving type safety. The migration will leverage existing type definitions and add new interfaces as needed to ensure comprehensive type coverage.

## Architecture

### Migration Strategy

The migration follows a systematic approach:

1. **File-by-file conversion**: Each JavaScript hook will be converted individually to minimize risk
2. **Type-first approach**: Leverage existing interfaces in `type.d.ts` and add new ones as needed
3. **Backward compatibility**: Ensure all existing functionality remains intact
4. **Progressive enhancement**: Add stricter typing where beneficial without breaking changes

### Type System Integration

The migration will integrate with the existing type system:

- **Existing interfaces**: Utilize `LogEntry`, `MemoryCheckResult`, `LogLevel`, and other defined types
- **New interfaces**: Add hook-specific return types and configuration interfaces
- **Generic patterns**: Use consistent patterns for hook return types and callback signatures

## Components and Interfaces

### 1. useKeyboardShortcuts Hook

**Current State**: JavaScript with JSDoc comments
**Target State**: TypeScript with proper interface definitions

**New Interfaces Needed**:
```typescript
interface KeyboardShortcutHandlers {
  onClearLogs?: () => void;
  onFocusFilter?: () => void;
  onOpenExportDialog?: () => void;
  onClearInput?: () => void;
  onToggleConnection?: () => void;
}
```

**Implementation Details**:
- Convert callback parameters to properly typed interface
- Use `React.KeyboardEvent` for event handling
- Maintain existing keyboard shortcut combinations
- Preserve JSDoc comments as TypeScript comments

### 2. useLogFilter Hook

**Current State**: JavaScript with basic filtering logic
**Target State**: TypeScript with enhanced type safety

**Existing Types Used**:
- `LogEntry[]` for input and output arrays
- No new interfaces needed (simple hook)

**Implementation Details**:
- Type parameters: `logs: LogEntry[]`, `filterText: string`, `useRegex: boolean`
- Return type: `LogEntry[]`
- Enhanced error handling with proper typing
- Maintain existing AND/OR filtering logic

### 3. useLogManager Hook

**Current State**: JavaScript with complex state management
**Target State**: TypeScript with comprehensive typing

**Existing Types Used**:
- `LogEntry` for individual log entries
- `LogLevel` for log types
- `LogManagerResult` interface (already exists)

**New Interfaces Needed**:
```typescript
interface LogManagerHookResult extends LogManagerResult {
  logsContainerRef: React.RefObject<HTMLDivElement>;
  addLogsBatch: (logEntries: BatchLogEntry[]) => void;
  handleScroll: (e: React.UIEvent<HTMLDivElement>) => void;
  autoScrollToBottom: () => void;
  cleanup: () => void;
}
```

**Implementation Details**:
- Use existing `BatchLogEntry` interface for batch operations
- Type all React refs properly
- Maintain performance optimization logic
- Add proper typing for scroll event handlers

### 4. usePerformanceMonitor Hook

**Current State**: JavaScript with memory monitoring
**Target State**: TypeScript using existing performance interfaces

**Existing Types Used**:
- `MemoryCheckResult` for memory information
- `PerformanceMonitorResult` interface (already exists)

**Implementation Details**:
- Return type matches existing `PerformanceMonitorResult`
- Use existing `MemoryCheckResult` for memory data
- Type utility function imports properly
- Maintain existing monitoring intervals and thresholds

### 5. useWebSocket Hook

**Current State**: JavaScript with WebSocket management
**Target State**: TypeScript with proper WebSocket typing

**Existing Types Used**:
- `WebSocketResult` interface (already exists)
- `WebSocketStatus` enum (already exists)

**New Interfaces Needed**:
```typescript
interface WebSocketHookResult {
  isConnected: boolean;
  lastMessage: string | null;
  sendMessage: (message: string) => boolean;
  reconnect: () => void;
}
```

**Implementation Details**:
- Use native `WebSocket` type for WebSocket instances
- Type message queue as `string[]`
- Use `React.MutableRefObject` for refs
- Maintain existing reconnection logic

## Data Models

### Enhanced Type Definitions

The following additions will be made to `src/type.d.ts`:

```typescript
// Keyboard shortcuts
interface KeyboardShortcutHandlers {
  onClearLogs?: () => void;
  onFocusFilter?: () => void;
  onOpenExportDialog?: () => void;
  onClearInput?: () => void;
  onToggleConnection?: () => void;
}

// Log Manager Extended Result
interface LogManagerHookResult extends LogManagerResult {
  logsContainerRef: React.RefObject<HTMLDivElement>;
  addLogsBatch: (logEntries: BatchLogEntry[]) => void;
  handleScroll: (e: React.UIEvent<HTMLDivElement>) => void;
  autoScrollToBottom: () => void;
  cleanup: () => void;
}

// WebSocket Hook Result (simplified version)
interface WebSocketHookResult {
  isConnected: boolean;
  lastMessage: string | null;
  sendMessage: (message: string) => boolean;
  reconnect: () => void;
}
```

## Error Handling

### Type-Safe Error Management

1. **Regex Errors**: In `useLogFilter`, catch and type regex compilation errors
2. **WebSocket Errors**: Properly type WebSocket error events
3. **Memory Errors**: Handle cases where performance API is unavailable
4. **Scroll Errors**: Type-safe handling of scroll event edge cases

### Error Boundaries

- Maintain existing try-catch blocks with proper error typing
- Add TypeScript-specific error handling where beneficial
- Ensure no runtime behavior changes during migration

## Testing Strategy

### Type Checking

1. **Compile-time validation**: Ensure all hooks compile without TypeScript errors
2. **Interface compliance**: Verify all return types match defined interfaces
3. **Import validation**: Confirm all type imports resolve correctly

### Runtime Compatibility

1. **Functional testing**: Ensure all existing functionality works unchanged
2. **Performance testing**: Verify no performance regressions
3. **Integration testing**: Test hooks work correctly with existing components

### Migration Validation

1. **Side-by-side comparison**: Compare JavaScript and TypeScript versions
2. **Type coverage**: Ensure comprehensive type coverage for all hook functions
3. **Documentation**: Verify TypeScript improves IntelliSense and documentation

## Implementation Phases

### Phase 1: Simple Hooks
- `useLogFilter` (minimal typing needed)
- `useKeyboardShortcuts` (straightforward interface)

### Phase 2: Complex Hooks  
- `usePerformanceMonitor` (existing interfaces)
- `useWebSocket` (moderate complexity)

### Phase 3: Advanced Hook
- `useLogManager` (most complex, requires extended interfaces)

### Phase 4: Integration
- Update type definitions
- Verify all imports and exports
- Final testing and validation

This phased approach minimizes risk and allows for iterative testing and validation of each migration step.