# PlatziAPI Users - API Testing Suite

A comprehensive API testing suite for the PlatziAPI Users service built with Playwright and TypeScript.

## 📋 Project Overview

This project contains automated API tests for user management endpoints. It validates CRUD operations, email availability checks, and ensures API responses meet schema requirements.

## 🛠️ Technology Stack

- **Playwright Test** (v1.61.1) - API and E2E testing framework
- **TypeScript** - Type-safe test development
- **Zod** (v4.4.3) - Runtime schema validation
- **Node.js** - Runtime environment

## 📁 Project Structure

```
platziapi-users/
├── tests/
│   ├── users/                          # User API tests
│   │   ├── create-user.spec.ts        # Create user endpoint tests
│   │   ├── get-user-by-id.spec.ts     # Get single user tests
│   │   ├── get-users.spec.ts          # Get all users tests
│   │   ├── update-user.spec.ts        # Update user tests
│   │   └── post-email-availability.spec.ts  # Email availability checks
│   └── tags.ts                         # Test tag definitions
├── app/
│   └── json-schemas/
│       ├── User.ts                    # Single user schema
│       └── Users.ts                   # Users collection schema
├── playwright-report/                 # Test report (generated)
├── test-results/                      # Test result artifacts
├── playwright.config.ts               # Playwright configuration
├── package.json                       # Dependencies
└── README.md                          # This file
```

## 🧪 Test Suites

### 1. Create User (`create-user.spec.ts`)

Tests successful user creation with required fields:

- Name, email, password, and avatar
- **Status**: 201 Created
- **Tags**: users, regression, smoke

### 2. Get All Users (`get-users.spec.ts`)

Retrieves and validates all users in the system:

- Validates response schema against `Users` schema
- Verifies user roles (admin or customer)
- Checks CORS headers and security policies
- **Status**: 200 OK
- **Tags**: users, smoke, regression

### 3. Get User by ID (`get-user-by-id.spec.ts`)

Retrieves a specific user and validates response:

- Creates a test user, then retrieves by ID
- Handles 404 errors for non-existent IDs
- **Status**: 200 OK
- **Tags**: users, regression, smoke

### 4. Update User (`update-user.spec.ts`)

Updates user information:

- Modifies name, email, password, and avatar
- Creates a new user then updates it
- **Status**: 200 OK
- **Tags**: users, regression, smoke

### 5. Email Availability (`post-email-availability.spec.ts`)

Checks if an email exists in the system:

- Tests `/api/v1/users/is-available` endpoint
- Returns false for existing emails
- Returns true for available emails
- **Tags**: regression, smoke, users

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
```

### Running Tests

Run all tests:

```bash
npx playwright test
```

Run tests with specific tag:

```bash
npx playwright test --grep @smoke
npx playwright test --grep @regression
```

Run a specific test file:

```bash
npx playwright test tests/users/create-user.spec.ts
```

Generate and view test report:

```bash
npx playwright show-report
```

## 📊 Test Artifacts

- **playwright-report/** - HTML test report with detailed results
- **test-results/** - Test result artifacts including error contexts and logs

## 🏷️ Test Tags

Tests are organized with the following tags:

- `@smoke` - Quick smoke tests
- `@regression` - Full regression suite
- `@users` - User-related tests

## 📝 Test Data

Tests use randomly generated email addresses to ensure test isolation and prevent conflicts:

```typescript
`test${getRandomNumber()}@gmail.com`;
```

## ✅ Quality Assurance

- Uses **soft assertions** for non-blocking validations
- Validates API responses against Zod schemas
- Tests follow AAA pattern (Arrange, Act, Assert)
- Comprehensive step-by-step testing approach
- Header and status code validation

## 📖 Additional Resources

- [Playwright Documentation](https://playwright.dev)
- [Zod Validation](https://zod.dev)
- [PlatziAPI Documentation](https://platzi.com)
