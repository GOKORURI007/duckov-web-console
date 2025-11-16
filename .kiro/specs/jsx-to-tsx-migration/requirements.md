# Requirements Document

## Introduction

This feature involves migrating all JSX components in the `frontend/src/components` directory to TypeScript (TSX) to improve type safety, developer experience, and code maintainability. The migration includes both main components and UI components, with proper type definitions and interfaces. Ignore all files in `components/ui`.

## Requirements

### Requirement 1

**User Story:** As a developer, I want all JSX components migrated to TSX, so that I can benefit from TypeScript's type checking and improved IDE support.

#### Acceptance Criteria

1. WHEN a developer opens any component file THEN the file SHALL have a .tsx extension instead of .jsx
2. WHEN a developer imports a component THEN the import SHALL work seamlessly with TypeScript
3. WHEN a developer uses a component THEN they SHALL receive proper type hints and error checking
4. WHEN the migration is complete THEN all original functionality SHALL be preserved

### Requirement 2

**User Story:** As a developer, I want proper TypeScript interfaces and types defined, so that component props are type-safe and well-documented.

#### Acceptance Criteria

1. WHEN a component receives props THEN the props SHALL be properly typed with TypeScript interfaces
2. WHEN a component uses React hooks THEN the hooks SHALL have proper type annotations
3. WHEN a component handles events THEN the event handlers SHALL have correct TypeScript event types
4. IF custom types are needed THEN they SHALL be defined in a centralized types file

### Requirement 3

**User Story:** As a developer, I want all UI components migrated to TSX, so that the design system components are type-safe.

#### Acceptance Criteria

1. WHEN migrating UI components THEN all 44 UI component files SHALL be converted from .jsx to .tsx
2. WHEN UI components use variant props THEN the variants SHALL be properly typed with union types
3. WHEN UI components use forwardRef THEN the ref types SHALL be correctly specified
4. WHEN UI components use external libraries THEN the library types SHALL be properly imported

### Requirement 4

**User Story:** As a developer, I want all main application components migrated to TSX, so that the core application logic is type-safe.

#### Acceptance Criteria

1. WHEN migrating main components THEN all 12 main component files SHALL be converted from .jsx to .tsx
2. WHEN components use i18n THEN the translation functions SHALL have proper types
3. WHEN components use custom hooks THEN the hook return types SHALL be properly typed
4. WHEN components handle WebSocket data THEN the data structures SHALL be properly typed

### Requirement 5

**User Story:** As a developer, I want a centralized types file, so that common interfaces and types can be shared across components.

#### Acceptance Criteria

1. WHEN common types are needed THEN they SHALL be defined in `src/types.d.ts`
2. WHEN components share similar prop structures THEN common interfaces SHALL be created
3. WHEN API responses are used THEN response types SHALL be defined
4. WHEN the types file is created THEN it SHALL be properly exported and importable

### Requirement 6

**User Story:** As a developer, I want the migration to maintain backward compatibility, so that existing functionality continues to work.

#### Acceptance Criteria

1. WHEN components are migrated THEN all existing imports SHALL continue to work
2. WHEN components are migrated THEN all existing functionality SHALL be preserved
3. WHEN components are migrated THEN the build process SHALL complete successfully
4. WHEN components are migrated THEN no runtime errors SHALL be introduced