# Implementation Plan

- [x] 1. Setup Zustand infrastructure and core types





  - Install Zustand dependency using pnpm and configure TypeScript types
  - Create base store interfaces and utility types for all stores
  - Set up store directory structure and export patterns
  - _Requirements: 1.1, 2.1, 3.1, 4.1, 5.1, 6.1_

- [x] 2. Implement LogStore with filtering capabilities





  - [x] 2.1 Create LogStore with basic log management actions


    - Implement addLog, addLogsBatch, clearLogs actions
    - Add logs array state and maxLogs configuration
    - Integrate existing log limiting and performance utilities
    - _Requirements: 1.1, 1.2, 1.5_

  - [x] 2.2 Add filtering state and actions to LogStore


    - Implement filterText, useRegex, caseSensitive, selectedLevels state
    - Add setFilterText, setUseRegex, toggleLogLevel actions
    - Create quickFilters management (add/remove quick filters)
    - _Requirements: 1.1, 1.4_

  - [x] 2.3 Implement computed filteredLogs with memoization


    - Create efficient selector for filtered logs computation
    - Integrate existing AND/OR filtering logic and regex support
    - Add performance optimizations for large log arrays
    - _Requirements: 1.1, 1.4_

  - [x] 2.4 Add scroll management state to LogStore
    - Implement isAutoScroll state and toggleAutoScroll action
    - Preserve existing scroll behavior and auto-scroll logic
    - _Requirements: 1.1, 1.5_

- [x] 2.5 Write unit tests for LogStore

    - Test log addition, clearing, and batch operations
    - Test filtering logic with various filter combinations
    - Test scroll state management and auto-scroll behavior
    - _Requirements: 1.1, 1.2, 1.4, 1.5_

- [x] 3. Implement WebSocketStore with connection management

  - [x] 3.1 Create WebSocketStore with connection state
    - Implement isConnected, wsUrl, lastMessage state
    - Add connect, disconnect, reconnect actions
    - Integrate existing WebSocket connection logic and auto-reconnection
    - _Requirements: 2.1, 2.2, 2.5_

  - [x] 3.2 Add message handling and queue processing


    - Implement sendMessage action with connection validation
    - Add message queue and processing logic from existing hook
    - Integrate with LogStore for automatic message logging
    - _Requirements: 2.1, 2.3, 2.4_

  - [x] 3.3 Implement WebSocket lifecycle management


    - Add proper cleanup and reconnection logic
    - Handle WebSocket errors and connection failures
    - Preserve existing message queuing behavior
    - _Requirements: 2.1, 2.2, 2.5_

- [x] 3.4 Write unit tests for WebSocketStore
    - Test connection state management and reconnection logic
    - Test message sending and queue processing
    - Test error handling and cleanup procedures
    - _Requirements: 2.1, 2.2, 2.3, 2.5_

- [x] 4. Implement CommandStore with history and autocomplete




  - [x] 4.1 Create CommandStore with input state management


    - Implement currentInput, ghostText state

    - Add setCurrentInput, clearInput actions
    - Integrate with existing command input logic
    - _Requirements: 5.1, 5.2, 5.5_

  - [x] 4.2 Add command history management


    - Implement commandHistory, historyIndex, pendingInput state
    - Add addCommand, getPreviousCommand, getNextCommand actions
    - Preserve existing history navigation and storage logic
    - _Requirements: 5.1, 5.3, 5.5_

  - [x] 4.3 Implement autocomplete functionality


    - Add findMatchingCommand and acceptAutocomplete actions
    - Integrate existing ghost text and autocomplete logic
    - Connect with command history for suggestions
    - _Requirements: 5.1, 5.3, 5.5_

  - [x] 4.4 Add command execution with store integration


    - Implement executeCommand action with special command handling
    - Integrate with WebSocketStore for sending commands
    - Connect with LogStore for command logging
    - Handle testui, testlog, stoptest commands internally
    - _Requirements: 5.1, 5.4, 5.5_

- [x] 4.5 Write unit tests for CommandStore
    - Test input state management and clearing
    - Test history navigation and command storage
    - Test autocomplete functionality and ghost text
    - Test command execution and store integration
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 5. Implement SettingsStore for UI state management





  - [x] 5.1 Create SettingsStore with theme management


    - Implement isDarkTheme state and toggleTheme action
    - Add setDarkTheme action for programmatic theme setting
    - Preserve existing theme persistence and DOM class management
    - _Requirements: 3.1, 3.2, 3.5_

  - [x] 5.2 Add dialog and modal state management


    - Implement dialog states (isExportDialogOpen, isConnectionConfigOpen, etc.)
    - Add open/close actions for each dialog type
    - Simplify existing dialog state management from Index.tsx
    - _Requirements: 3.1, 3.2, 3.4, 3.5_

  - [x] 5.3 Add UI visibility state management


    - Implement showSettingsMenu, showQuickFilters state
    - Add toggle actions and visibility management
    - Integrate with existing click-outside logic
    - _Requirements: 3.1, 3.2, 3.4, 3.5_

- [x] 5.4 Write unit tests for SettingsStore






    - Test theme management and persistence
    - Test dialog state management and actions
    - Test UI visibility state and toggle actions
    - _Requirements: 3.1, 3.2, 3.4, 3.5_

- [x] 6. Implement PerformanceStore for monitoring





  - [x] 6.1 Create PerformanceStore with memory monitoring


    - Implement memoryInfo, isMonitoring, isHighMemoryUsage state
    - Add startMonitoring, stopMonitoring, getCurrentMemoryUsage actions
    - Integrate existing performance monitoring logic and intervals
    - _Requirements: 4.1, 4.2, 4.4, 4.5_

  - [x] 6.2 Add memory management actions


    - Implement clearMemory action with garbage collection
    - Add memory threshold checking and high usage detection
    - Preserve existing performance utility integration
    - _Requirements: 4.1, 4.3, 4.4, 4.5_

- [x] 6.3 Write unit tests for PerformanceStore
    - Test memory monitoring start/stop functionality
    - Test memory usage calculation and threshold detection
    - Test memory clearing and garbage collection
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [x] 7. Migrate LogDisplay and LogFilterInput components





  - [x] 7.1 Refactor LogDisplay component to use LogStore


    - Replace props with direct LogStore access for logs and filtering
    - Update component to use filteredLogs selector
    - Simplify component interface by removing log-related props
    - _Requirements: 6.1, 6.2, 6.4_

  - [x] 7.2 Refactor LogFilterInput component to use LogStore


    - Replace filter props with direct LogStore access
    - Update all filter actions to use store methods
    - Remove filter-related props from component interface
    - _Requirements: 6.1, 6.2, 6.4_

  - [x] 7.3 Update scroll handling integration


    - Connect LogDisplay scroll events with LogStore scroll state
    - Preserve existing auto-scroll behavior and performance optimizations
    - Remove scroll-related props from component interface
    - _Requirements: 6.1, 6.2, 6.4_

- [x] 8. Migrate Header and CommandInput components





  - [x] 8.1 Refactor Header component to use multiple stores


    - Replace connection props with WebSocketStore access
    - Replace settings props with SettingsStore access
    - Replace performance props with PerformanceStore access
    - Simplify Header component interface significantly
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [x] 8.2 Refactor CommandInput component to use CommandStore


    - Replace command props with direct CommandStore access
    - Update input handling to use store actions
    - Remove command-related props from component interface
    - _Requirements: 6.1, 6.2, 6.4_

  - [x] 8.3 Integrate keyboard shortcuts with stores


    - Update useKeyboardShortcuts to work with store actions
    - Connect keyboard shortcuts directly to store methods
    - Remove callback props from keyboard shortcut configuration
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 9. Refactor Index.tsx to eliminate prop drilling





  - [x] 9.1 Remove state management from Index.tsx


    - Delete all useState hooks that are now managed by stores
    - Remove state-related useEffect hooks
    - Clean up state initialization and management code
    - _Requirements: 6.1, 6.2, 6.4, 6.5_

  - [x] 9.2 Simplify component prop passing


    - Remove all props that are now accessed directly from stores
    - Update component instantiation to only pass essential props
    - Eliminate callback prop drilling throughout component tree
    - _Requirements: 6.1, 6.2, 6.4, 6.5_

  - [x] 9.3 Add store initialization and cleanup


    - Initialize stores with appropriate default values
    - Add proper cleanup for store subscriptions and timers
    - Ensure stores are properly connected and communicating
    - _Requirements: 6.1, 6.2, 6.3, 6.5_

- [x] 10. Remove deprecated hooks and optimize performance





  - [x] 10.1 Remove unused custom hooks


    - Delete useLogManager, useWebSocket, useCommandHistory hooks
    - Remove useLogFilter and usePerformanceMonitor hooks
    - Clean up hook imports and dependencies
    - _Requirements: 6.4, 6.5_

  - [x] 10.2 Optimize store selectors and subscriptions


    - Add memoized selectors for expensive computations
    - Implement selective subscriptions to prevent unnecessary re-renders
    - Optimize cross-store communication patterns
    - _Requirements: 6.1, 6.2, 6.3_

  - [x] 10.3 Add error handling and edge case management


    - Implement store-level error handling for all operations
    - Add fallback states for store initialization failures
    - Ensure graceful degradation when stores are unavailable
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 10.4 Write integration tests for complete workflow






    - Test end-to-end functionality with all stores integrated
    - Test component interactions with store state changes
    - Test cross-store communication and data flow
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_