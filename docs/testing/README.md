# Testing Documentation

This document provides comprehensive information about the testing strategy, setup, and execution for the Creator-Brand Equity Partnership Marketplace.

## Table of Contents

- [Testing Strategy](#testing-strategy)
- [Test Types](#test-types)
- [Setup Instructions](#setup-instructions)
- [Running Tests](#running-tests)
- [Coverage Requirements](#coverage-requirements)
- [CI/CD Integration](#cicd-integration)
- [Test Data Management](#test-data-management)
- [Troubleshooting](#troubleshooting)

## Testing Strategy

Our testing strategy follows the test pyramid principle with emphasis on:

1. **Unit Tests (70%)** - Fast, isolated tests for individual functions and components
2. **Integration Tests (20%)** - Tests for API endpoints, database interactions, and component integration
3. **End-to-End Tests (10%)** - Critical user journey validation

### Quality Gates

- **Minimum 80% code coverage** for all backend services
- **100% coverage** for critical business logic (authentication, matching, payments)
- **Zero high-severity security vulnerabilities**
- **All E2E tests passing** before deployment

## Test Types

### 1. Backend Testing

Located in `/backend/tests/`

#### Unit Tests (`/backend/tests/unit/`)
- **Services**: UserService, MatchingService, AgreementService
- **Controllers**: Auth, User, Match controllers
- **Utilities**: Helper functions, validators

#### Integration Tests (`/backend/tests/integration/`)
- **API Endpoints**: Authentication, user management, matching
- **Database**: Migrations, data integrity
- **Middleware**: Security, validation, error handling

#### Security Tests (`/backend/tests/security/`)
- **OWASP Top 10**: SQL injection, XSS, CSRF
- **Authentication**: Token validation, session management
- **Authorization**: Role-based access control

### 2. Frontend Testing

Located in `/frontend/__tests__/`

#### Component Tests (`/frontend/__tests__/components/`)
- **Atoms**: Button, Input, Typography
- **Molecules**: Card, Form components
- **Organisms**: SwipeCard, Navigation

#### Screen Tests (`/frontend/__tests__/screens/`)
- **Authentication**: Login, Signup, Password Reset
- **Core Features**: Discovery, Profile, Chat

#### Redux Tests (`/frontend/__tests__/store/`)
- **Slices**: Auth, Matching, Chat state management
- **Async Actions**: API integration testing
- **Selectors**: State derivation logic

### 3. End-to-End Testing

Located in `/e2e/`

#### Web E2E (Cypress)
- **User Onboarding**: Registration and profile setup
- **Core Workflows**: Matching, messaging, agreements
- **Cross-browser Testing**: Chrome, Firefox, Safari

#### Mobile E2E (Detox)
- **Native Interactions**: Gestures, navigation
- **Platform-specific**: iOS and Android behaviors
- **Performance**: App startup, screen transitions

### 4. Performance Testing

Located in `/performance/`

#### Load Testing (k6)
- **API Performance**: Response times under load
- **Scalability**: Concurrent user handling
- **Stress Testing**: Breaking point identification

#### Bundle Analysis
- **Frontend Size**: JavaScript bundle optimization
- **Asset Optimization**: Image and resource compression

## Setup Instructions

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Redis 7+
- k6 (for performance testing)

### Backend Setup

```bash
cd backend
npm install
cp config/environments/development.env .env.test
npm run db:migrate:test
```

### Frontend Setup

```bash
cd frontend
npm install
# For mobile E2E testing
npm run android  # or npm run ios
```

### E2E Setup

```bash
cd e2e
npm install
npx cypress install
```

## Running Tests

### Backend Tests

```bash
# All tests with coverage
npm test

# Specific test types
npm run test:unit
npm run test:integration
npm run test:security

# Watch mode
npm run test:watch
```

### Frontend Tests

```bash
# All tests
npm test

# Specific test types
npm run test:components
npm run test:screens
npm run test:store

# Coverage report
npm run test:coverage
```

### End-to-End Tests

```bash
# Web E2E
cd e2e
npm run test:e2e

# Mobile E2E
npm run test:e2e:mobile:ios
npm run test:e2e:mobile:android
```

### Performance Tests

```bash
# Start backend server
cd backend
npm run start:prod

# Run load tests
cd performance/k6
k6 run api-load-test.js
```

## Coverage Requirements

### Backend Coverage Targets
- **Overall**: 80% minimum
- **Services**: 90% minimum (critical business logic)
- **Controllers**: 85% minimum
- **Utilities**: 80% minimum

### Frontend Coverage Targets
- **Components**: 80% minimum
- **Screens**: 75% minimum
- **Redux Logic**: 90% minimum

### Coverage Reports

Coverage reports are generated in:
- Backend: `/backend/coverage/`
- Frontend: `/frontend/coverage/`

View HTML reports:
```bash
# Backend
open backend/coverage/lcov-report/index.html

# Frontend
open frontend/coverage/lcov-report/index.html
```

## CI/CD Integration

### GitHub Actions Workflows

1. **Test Suite** (`.github/workflows/test.yml`)
   - Runs on every PR and push to main/develop
   - Parallel execution of all test types
   - Coverage reporting to Codecov

2. **Code Quality** (`.github/workflows/code-quality.yml`)
   - Linting and formatting checks
   - Security scanning with Semgrep
   - Bundle size analysis

3. **Deployment** (`.github/workflows/deploy.yml`)
   - Runs tests before deployment
   - Staging and production environments
   - Post-deployment health checks

### Required Secrets

Configure these secrets in GitHub Actions:
- `CODECOV_TOKEN`: For coverage reporting
- `SONAR_TOKEN`: For SonarQube analysis
- `SNYK_TOKEN`: For security scanning
- `CYPRESS_RECORD_KEY`: For Cypress Dashboard

## Test Data Management

### Test Data Generators

Located in `/backend/tests/helpers/testDataGenerator.js`:

```javascript
// Generate test users
const users = TestDataGenerator.generateUsers(5);

// Generate creator profiles
const creators = TestDataGenerator.generateCreators(3);

// Generate matches
const matches = TestDataGenerator.generateMatches(10);
```

### Database Seeding

```bash
# Seed test data
npm run db:seed:test

# Seed performance test data
npm run db:seed:perf
```

### Frontend Test Helpers

Located in `/frontend/__tests__/helpers/testHelpers.js`:

```javascript
import { renderWithProviders } from '../helpers/testHelpers';

// Render component with Redux store
const { store } = renderWithProviders(<Component />, {
  initialState: { auth: { user: mockUser } }
});
```

## Troubleshooting

### Common Issues

#### Backend Tests

**Database Connection Issues**
```bash
# Check PostgreSQL is running
pg_isready -h localhost -p 5432

# Reset test database
dropdb creatormarket_test
createdb creatormarket_test
npm run db:migrate:test
```

**Redis Connection Issues**
```bash
# Check Redis is running
redis-cli ping

# Should return PONG
```

#### Frontend Tests

**React Native Testing Issues**
```bash
# Clear Metro cache
npx react-native start --reset-cache

# Clear Jest cache
npx jest --clearCache
```

**Mock Issues**
- Ensure all React Native modules are properly mocked in `/frontend/__tests__/setup.js`
- Check that navigation mocks match your navigation structure

#### E2E Tests

**Cypress Issues**
```bash
# Verify Cypress installation
npx cypress verify

# Clear Cypress cache
npx cypress cache clear
```

**Detox Issues**
```bash
# Rebuild app for testing
npm run android  # or ios
detox clean-framework-cache
```

### Performance Test Issues

**k6 Installation**
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install k6

# macOS
brew install k6
```

**Load Test Environment**
- Ensure backend is running in production mode
- Use a separate test database for performance tests
- Monitor system resources during tests

## Best Practices

### Writing Tests

1. **Test Naming**: Use descriptive names that explain what is being tested
2. **Test Structure**: Follow AAA pattern (Arrange, Act, Assert)
3. **Isolation**: Tests should not depend on each other
4. **Mocking**: Mock external dependencies appropriately
5. **Data Cleanup**: Clean up test data after each test

### Maintaining Tests

1. **Regular Updates**: Keep tests updated with code changes
2. **Flaky Tests**: Fix or remove unreliable tests immediately
3. **Performance**: Keep test execution time reasonable
4. **Documentation**: Update test docs when adding new test types

### Security Testing

1. **Regular Scans**: Run security tests on every commit
2. **Dependency Updates**: Keep dependencies updated for security
3. **Vulnerability Reports**: Address high-severity issues immediately
4. **Penetration Testing**: Schedule regular professional security audits

## Metrics and Monitoring

### Test Metrics

- **Code Coverage**: Track coverage trends over time
- **Test Execution Time**: Monitor for performance degradation
- **Test Reliability**: Track flaky test frequency
- **Bug Detection Rate**: Measure test effectiveness

### Monitoring Tools

- **Codecov**: Coverage tracking and visualization
- **SonarQube**: Code quality and security analysis
- **Cypress Dashboard**: E2E test results and insights
- **k6 Cloud**: Performance test result analysis

## Contributing

When adding new features:

1. Write tests first (TDD approach)
2. Ensure coverage requirements are met
3. Update documentation if needed
4. Run full test suite before submitting PR

For questions or issues with testing, please contact the QA team or create an issue in the repository.