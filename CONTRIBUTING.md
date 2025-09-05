# Contributing to Creator-Brand Equity Partnership Marketplace

Thank you for your interest in contributing to the Creator-Brand Equity Partnership Marketplace! We value all contributions and are excited to work with the community to build a better platform for creators and brands.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Process](#development-process)
- [How to Contribute](#how-to-contribute)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Documentation](#documentation)
- [Community](#community)

## Code of Conduct

### Our Pledge

We are committed to providing a friendly, safe, and welcoming environment for all contributors, regardless of experience level, gender identity and expression, sexual orientation, disability, personal appearance, body size, race, ethnicity, age, religion, nationality, or any other characteristic.

### Our Standards

**Examples of behavior that contributes to a positive environment:**
- Using welcoming and inclusive language
- Being respectful of differing viewpoints and experiences
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards other community members

**Examples of unacceptable behavior:**
- Harassment, discriminatory language, or personal attacks
- Public or private harassment
- Publishing others' private information without permission
- Conduct which would be considered inappropriate in a professional setting

### Enforcement

Instances of abusive, harassing, or otherwise unacceptable behavior may be reported to the project team at conduct@creatormarket.com. All complaints will be reviewed and investigated promptly and fairly.

## Getting Started

### Prerequisites

Before you begin contributing, ensure you have:

1. **Development Environment**:
   ```bash
   # Required versions
   Node.js >= 20.2.1
   npm >= 9.0.0
   Python >= 3.9
   Git >= 2.30
   ```

2. **Tools Setup**:
   ```bash
   # Install development tools
   npm install -g eslint prettier nodemon
   pip install pre-commit black flake8
   ```

3. **Fork & Clone**:
   ```bash
   # Fork the repository on GitHub
   # Clone your fork
   git clone https://github.com/YOUR_USERNAME/creatormarket.git
   cd creatormarket
   
   # Add upstream remote
   git remote add upstream https://github.com/creatormarket/creatormarket.git
   ```

4. **Install Dependencies**:
   ```bash
   # Backend
   cd backend && npm install
   
   # Frontend
   cd ../frontend && npm install
   
   # ML Service
   cd ../ml-service && pip install -r requirements.txt -r requirements-dev.txt
   ```

5. **Environment Setup**:
   ```bash
   # Copy environment templates
   cp .env.example .env
   # Edit .env with your local configuration
   ```

### Development Environment

#### Local Setup

```bash
# Start PostgreSQL and Redis
# Ensure they're running on default ports

# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm start

# Terminal 3: ML Service
cd ml-service
uvicorn app.main:app --reload
```

## Development Process

### Branch Strategy

We use a Git Flow-inspired branching strategy:

```
main
├── develop
│   ├── feature/feature-name
│   ├── bugfix/bug-description
│   └── hotfix/critical-fix
└── release/v1.0.0
```

### Branch Naming Conventions

- `feature/` - New features
- `bugfix/` - Bug fixes
- `hotfix/` - Critical production fixes
- `chore/` - Maintenance tasks
- `docs/` - Documentation updates
- `test/` - Test additions or fixes
- `refactor/` - Code refactoring

Example: `feature/add-oauth-login`

### Commit Message Format

We follow the Conventional Commits specification:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Test additions or corrections
- `chore`: Maintenance tasks
- `ci`: CI/CD changes

**Examples:**
```bash
feat(auth): add two-factor authentication

Implemented TOTP-based 2FA with backup codes.
Users can now enable 2FA from their security settings.

Closes #123

fix(matching): correct score calculation for new users

The matching algorithm was incorrectly handling users
with no prior interactions, causing null pointer exceptions.

Fixes #456
```

## How to Contribute

### Types of Contributions

#### 1. Bug Reports

**Before submitting a bug report:**
- Check the [issue tracker](https://github.com/creatormarket/creatormarket/issues) to avoid duplicates
- Collect relevant information (logs, screenshots, system info)

**Bug report should include:**
- Clear, descriptive title
- Steps to reproduce
- Expected behavior
- Actual behavior
- System information
- Relevant logs or error messages

**Template:**
```markdown
### Description
Brief description of the bug

### Steps to Reproduce
1. Go to '...'
2. Click on '...'
3. Scroll down to '...'
4. See error

### Expected Behavior
What should happen

### Actual Behavior
What actually happens

### Environment
- OS: [e.g., macOS 12.0]
- Browser: [e.g., Chrome 96]
- Node version: [e.g., 20.2.1]
- App version: [e.g., 1.0.0]

### Additional Context
Any other relevant information
```

#### 2. Feature Requests

**Feature request should include:**
- Clear use case
- Proposed solution
- Alternative solutions considered
- Mockups or examples (if applicable)

#### 3. Code Contributions

**Finding issues to work on:**
- Look for issues labeled `good first issue`
- Check issues labeled `help wanted`
- Review the [project roadmap](https://github.com/creatormarket/creatormarket/projects)

**Before starting work:**
1. Comment on the issue to claim it
2. Wait for maintainer assignment
3. Discuss approach if needed

### Development Workflow

1. **Create a branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make changes**:
   - Write clean, documented code
   - Follow coding standards
   - Add tests for new functionality
   - Update documentation

3. **Test your changes**:
   ```bash
   # Run all tests
   npm test
   
   # Run specific test file
   npm test -- path/to/test.spec.js
   
   # Run with coverage
   npm run test:coverage
   ```

4. **Lint your code**:
   ```bash
   # JavaScript/TypeScript
   npm run lint
   npm run lint:fix
   
   # Python
   black ml-service/
   flake8 ml-service/
   ```

5. **Commit changes**:
   ```bash
   git add .
   git commit -m "feat(scope): add amazing feature"
   ```

6. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```

7. **Create Pull Request**:
   - Use the PR template
   - Link related issues
   - Request reviews

## Pull Request Process

### PR Requirements

Before submitting a PR, ensure:

- [ ] Code follows project style guidelines
- [ ] All tests pass
- [ ] New tests added for new features
- [ ] Documentation updated
- [ ] No merge conflicts
- [ ] Commits are meaningful and atomic
- [ ] PR description is complete

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Related Issues
Fixes #(issue number)

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Checklist
- [ ] My code follows the style guidelines
- [ ] I have performed a self-review
- [ ] I have commented my code where necessary
- [ ] I have updated the documentation
- [ ] My changes generate no new warnings
- [ ] New and existing tests pass locally
- [ ] Any dependent changes have been merged

## Screenshots (if applicable)
[Add screenshots here]

## Additional Notes
[Any additional information]
```

### Review Process

1. **Automated Checks**: CI/CD runs tests, linting, and security scans
2. **Code Review**: At least one maintainer reviews the code
3. **Testing**: QA team tests significant changes
4. **Approval**: PR requires approval before merge
5. **Merge**: Maintainer merges using squash and merge

## Coding Standards

### JavaScript/TypeScript

```javascript
// File naming: camelCase for files, PascalCase for components
// userService.js, UserProfile.tsx

// Use const/let, avoid var
const immutableValue = 42;
let mutableValue = 'hello';

// Use arrow functions for callbacks
array.map(item => item * 2);

// Async/await over promises
async function fetchData() {
  try {
    const response = await api.get('/data');
    return response.data;
  } catch (error) {
    logger.error('Failed to fetch data:', error);
    throw error;
  }
}

// Destructuring
const { name, email } = user;

// Template literals
const message = `Welcome, ${name}!`;

// Error handling
class CustomError extends Error {
  constructor(message, code) {
    super(message);
    this.code = code;
  }
}
```

### Python

```python
# Follow PEP 8
# Use type hints
from typing import List, Dict, Optional

def calculate_match_score(
    creator_id: str,
    brand_id: str,
    weights: Optional[Dict[str, float]] = None
) -> float:
    """
    Calculate match score between creator and brand.
    
    Args:
        creator_id: Unique identifier for creator
        brand_id: Unique identifier for brand
        weights: Optional scoring weights
        
    Returns:
        Match score between 0 and 100
        
    Raises:
        ValueError: If IDs are invalid
    """
    if not creator_id or not brand_id:
        raise ValueError("Invalid creator or brand ID")
    
    # Implementation
    return score

# Use dataclasses for data structures
from dataclasses import dataclass

@dataclass
class MatchResult:
    score: float
    confidence: float
    factors: List[str]
```

### SQL

```sql
-- Use consistent formatting
-- Uppercase for SQL keywords
-- Meaningful table/column names

SELECT 
    u.id,
    u.email,
    c.display_name,
    COUNT(m.id) AS match_count
FROM 
    users u
    INNER JOIN creators c ON u.id = c.user_id
    LEFT JOIN matches m ON c.user_id = m.creator_id
WHERE 
    u.is_active = TRUE
    AND u.created_at >= NOW() - INTERVAL '30 days'
GROUP BY 
    u.id, u.email, c.display_name
ORDER BY 
    match_count DESC
LIMIT 10;
```

## Testing Guidelines

### Test Structure

```
tests/
├── unit/           # Unit tests
├── integration/    # Integration tests
├── e2e/           # End-to-end tests
└── fixtures/      # Test data
```

### Writing Tests

#### JavaScript/TypeScript

```javascript
// Jest test example
describe('UserService', () => {
  let userService;
  
  beforeEach(() => {
    userService = new UserService();
  });
  
  describe('createUser', () => {
    it('should create a new user with valid data', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'SecurePass123!',
        role: 'creator'
      };
      
      const user = await userService.createUser(userData);
      
      expect(user).toBeDefined();
      expect(user.email).toBe(userData.email);
      expect(user.role).toBe(userData.role);
    });
    
    it('should throw error for invalid email', async () => {
      const userData = {
        email: 'invalid-email',
        password: 'SecurePass123!',
        role: 'creator'
      };
      
      await expect(userService.createUser(userData))
        .rejects
        .toThrow('Invalid email format');
    });
  });
});
```

#### Python

```python
# Pytest example
import pytest
from app.services import MatchingService

class TestMatchingService:
    @pytest.fixture
    def matching_service(self):
        return MatchingService()
    
    def test_calculate_match_score_valid(self, matching_service):
        score = matching_service.calculate_match_score(
            creator_id="creator_123",
            brand_id="brand_456"
        )
        
        assert 0 <= score <= 100
        assert isinstance(score, float)
    
    def test_calculate_match_score_invalid_id(self, matching_service):
        with pytest.raises(ValueError) as exc_info:
            matching_service.calculate_match_score(
                creator_id="",
                brand_id="brand_456"
            )
        
        assert "Invalid creator or brand ID" in str(exc_info.value)
```

### Test Coverage

Maintain minimum test coverage:
- Unit tests: 80%
- Integration tests: 60%
- Critical paths: 100%

## Documentation

### Code Documentation

#### JavaScript/TypeScript

```javascript
/**
 * Calculate the engagement rate for a creator
 * @param {Object} metrics - Creator metrics object
 * @param {number} metrics.followers - Total followers
 * @param {number} metrics.likes - Total likes
 * @param {number} metrics.comments - Total comments
 * @param {number} metrics.shares - Total shares
 * @returns {number} Engagement rate as percentage
 * @throws {Error} If metrics are invalid
 * @example
 * const rate = calculateEngagementRate({
 *   followers: 10000,
 *   likes: 500,
 *   comments: 50,
 *   shares: 25
 * });
 * // returns 5.75
 */
function calculateEngagementRate(metrics) {
  // Implementation
}
```

#### Python

```python
def process_batch_matches(
    user_ids: List[str],
    limit: int = 20,
    filters: Optional[Dict] = None
) -> List[MatchResult]:
    """
    Process batch matching for multiple users.
    
    This function generates match recommendations for a list of users
    using the ML matching engine. Results are cached for performance.
    
    Parameters
    ----------
    user_ids : List[str]
        List of user identifiers to process
    limit : int, optional
        Maximum matches per user (default: 20)
    filters : Dict, optional
        Additional filtering criteria
        
    Returns
    -------
    List[MatchResult]
        List of match results for all users
        
    Raises
    ------
    ValueError
        If user_ids is empty or limit is invalid
    MatchingError
        If matching engine fails
        
    Examples
    --------
    >>> results = process_batch_matches(
    ...     user_ids=['user1', 'user2'],
    ...     limit=10,
    ...     filters={'min_score': 0.7}
    ... )
    >>> len(results)
    20
    """
    # Implementation
```

### API Documentation

Use OpenAPI/Swagger format:

```yaml
paths:
  /api/matches:
    get:
      summary: Get match recommendations
      description: Retrieve personalized match recommendations for the authenticated user
      tags:
        - Matching
      security:
        - bearerAuth: []
      parameters:
        - in: query
          name: limit
          schema:
            type: integer
            default: 20
          description: Maximum number of matches to return
        - in: query
          name: offset
          schema:
            type: integer
            default: 0
          description: Pagination offset
      responses:
        '200':
          description: Successful response
          content:
            application/json:
              schema:
                type: object
                properties:
                  matches:
                    type: array
                    items:
                      $ref: '#/components/schemas/Match'
                  total:
                    type: integer
                  hasMore:
                    type: boolean
        '401':
          $ref: '#/components/responses/Unauthorized'
```

## Community

### Communication Channels

- **GitHub Discussions**: Technical discussions and questions
- **Discord**: Real-time chat and community support
- **Stack Overflow**: Tag questions with `creatormarket`
- **Blog**: Technical articles and updates at blog.creatormarket.com

### Getting Help

1. Check the [documentation](./docs)
2. Search [existing issues](https://github.com/creatormarket/creatormarket/issues)
3. Ask in [GitHub Discussions](https://github.com/creatormarket/creatormarket/discussions)
4. Join our [Discord server](https://discord.gg/creatormarket)

### Recognition

We value all contributions! Contributors are recognized through:
- Credits in release notes
- Contributors page on our website
- Special Discord roles
- Swag for significant contributions

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Questions?

If you have questions about contributing, please:
1. Check this guide thoroughly
2. Search existing issues and discussions
3. Ask in our Discord #contributing channel
4. Email us at opensource@creatormarket.com

Thank you for contributing to Creator-Brand Equity Partnership Marketplace!

---

**Document Version**: 1.0.0
**Last Updated**: January 21, 2025