#!/bin/bash

# Test Runner Script for Creator Market
# Usage: ./scripts/test-runner.sh [backend|frontend|e2e|performance|all]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Functions
print_header() {
    echo -e "${BLUE}================================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}================================================${NC}"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

# Check prerequisites
check_prerequisites() {
    print_header "Checking Prerequisites"
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js is required but not installed"
        exit 1
    fi
    print_success "Node.js $(node --version)"
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        print_error "npm is required but not installed"
        exit 1
    fi
    print_success "npm $(npm --version)"
    
    # Check PostgreSQL
    if ! command -v psql &> /dev/null; then
        print_warning "PostgreSQL not found - database tests may fail"
    else
        print_success "PostgreSQL available"
    fi
    
    # Check Redis
    if ! command -v redis-cli &> /dev/null; then
        print_warning "Redis not found - cache tests may fail"
    else
        print_success "Redis available"
    fi
}

# Setup test environment
setup_environment() {
    print_header "Setting Up Test Environment"
    
    # Set test environment variables
    export NODE_ENV=test
    export DATABASE_URL=${DATABASE_URL:-"postgresql://postgres:postgres@localhost:5432/creatormarket_test"}
    export REDIS_URL=${REDIS_URL:-"redis://localhost:6379"}
    
    print_success "Environment configured for testing"
}

# Run backend tests
run_backend_tests() {
    print_header "Running Backend Tests"
    
    cd backend
    
    # Install dependencies if needed
    if [ ! -d "node_modules" ]; then
        print_warning "Installing backend dependencies..."
        npm ci
    fi
    
    # Setup test database
    print_warning "Setting up test database..."
    npm run db:migrate:test || true
    
    # Run tests with coverage
    echo "Running unit tests..."
    npm run test:unit || return 1
    
    echo "Running integration tests..."
    npm run test:integration || return 1
    
    echo "Running security tests..."
    npm run test:security || return 1
    
    echo "Generating coverage report..."
    npm run test:coverage || return 1
    
    cd ..
    print_success "Backend tests completed"
}

# Run frontend tests
run_frontend_tests() {
    print_header "Running Frontend Tests"
    
    cd frontend
    
    # Install dependencies if needed
    if [ ! -d "node_modules" ]; then
        print_warning "Installing frontend dependencies..."
        npm ci
    fi
    
    # Run tests
    echo "Running component tests..."
    npm run test:components || return 1
    
    echo "Running screen tests..."
    npm run test:screens || return 1
    
    echo "Running Redux tests..."
    npm run test:store || return 1
    
    echo "Generating coverage report..."
    npm run test:coverage || return 1
    
    cd ..
    print_success "Frontend tests completed"
}

# Run E2E tests
run_e2e_tests() {
    print_header "Running End-to-End Tests"
    
    # Check if backend is running
    if ! curl -f http://localhost:3001/api/health > /dev/null 2>&1; then
        print_warning "Backend not running, starting test server..."
        cd backend
        npm run start:test &
        BACKEND_PID=$!
        cd ..
        
        # Wait for backend to start
        echo "Waiting for backend to start..."
        for i in {1..30}; do
            if curl -f http://localhost:3001/api/health > /dev/null 2>&1; then
                break
            fi
            sleep 1
        done
        
        if ! curl -f http://localhost:3001/api/health > /dev/null 2>&1; then
            print_error "Backend failed to start"
            return 1
        fi
    fi
    
    cd e2e
    
    # Install dependencies if needed
    if [ ! -d "node_modules" ]; then
        print_warning "Installing E2E dependencies..."
        npm ci
    fi
    
    # Run Cypress tests
    echo "Running Cypress E2E tests..."
    npm run test:e2e || return 1
    
    cd ..
    
    # Cleanup
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID || true
    fi
    
    print_success "E2E tests completed"
}

# Run performance tests
run_performance_tests() {
    print_header "Running Performance Tests"
    
    # Check if k6 is installed
    if ! command -v k6 &> /dev/null; then
        print_error "k6 is required for performance tests"
        print_warning "Install k6: https://k6.io/docs/getting-started/installation/"
        return 1
    fi
    
    # Check if backend is running
    if ! curl -f http://localhost:3001/api/health > /dev/null 2>&1; then
        print_warning "Backend not running, starting production server..."
        cd backend
        npm run db:seed:perf
        npm run start:prod &
        BACKEND_PID=$!
        cd ..
        
        # Wait for backend to start
        echo "Waiting for backend to start..."
        for i in {1..30}; do
            if curl -f http://localhost:3001/api/health > /dev/null 2>&1; then
                break
            fi
            sleep 1
        done
        
        if ! curl -f http://localhost:3001/api/health > /dev/null 2>&1; then
            print_error "Backend failed to start"
            return 1
        fi
    fi
    
    # Run k6 tests
    cd performance/k6
    echo "Running k6 load tests..."
    k6 run api-load-test.js || return 1
    cd ../..
    
    # Cleanup
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID || true
    fi
    
    print_success "Performance tests completed"
}

# Generate test report
generate_report() {
    print_header "Generating Test Report"
    
    REPORT_FILE="test-report-$(date +%Y%m%d-%H%M%S).md"
    
    cat > "$REPORT_FILE" << EOF
# Test Report - $(date)

## Summary

| Test Suite | Status | Coverage |
|------------|--------|----------|
| Backend    | $BACKEND_STATUS | $BACKEND_COVERAGE |
| Frontend   | $FRONTEND_STATUS | $FRONTEND_COVERAGE |
| E2E        | $E2E_STATUS | N/A |
| Performance| $PERF_STATUS | N/A |

## Coverage Reports

- Backend: [backend/coverage/lcov-report/index.html](backend/coverage/lcov-report/index.html)
- Frontend: [frontend/coverage/lcov-report/index.html](frontend/coverage/lcov-report/index.html)

## Next Steps

- Review failing tests if any
- Address coverage gaps below 80%
- Update documentation as needed

EOF
    
    print_success "Test report generated: $REPORT_FILE"
}

# Main script
main() {
    local test_type=${1:-"all"}
    
    check_prerequisites
    setup_environment
    
    # Initialize status variables
    BACKEND_STATUS="❌"
    FRONTEND_STATUS="❌"
    E2E_STATUS="❌"
    PERF_STATUS="❌"
    BACKEND_COVERAGE="N/A"
    FRONTEND_COVERAGE="N/A"
    
    case $test_type in
        "backend")
            if run_backend_tests; then
                BACKEND_STATUS="✅"
            fi
            ;;
        "frontend")
            if run_frontend_tests; then
                FRONTEND_STATUS="✅"
            fi
            ;;
        "e2e")
            if run_e2e_tests; then
                E2E_STATUS="✅"
            fi
            ;;
        "performance")
            if run_performance_tests; then
                PERF_STATUS="✅"
            fi
            ;;
        "all")
            if run_backend_tests; then
                BACKEND_STATUS="✅"
            fi
            
            if run_frontend_tests; then
                FRONTEND_STATUS="✅"
            fi
            
            if run_e2e_tests; then
                E2E_STATUS="✅"
            fi
            
            if run_performance_tests; then
                PERF_STATUS="✅"
            fi
            ;;
        *)
            print_error "Invalid test type: $test_type"
            echo "Usage: $0 [backend|frontend|e2e|performance|all]"
            exit 1
            ;;
    esac
    
    generate_report
    
    print_header "Test Execution Complete"
    echo "Backend: $BACKEND_STATUS"
    echo "Frontend: $FRONTEND_STATUS"
    echo "E2E: $E2E_STATUS"
    echo "Performance: $PERF_STATUS"
}

# Run main function with all arguments
main "$@"