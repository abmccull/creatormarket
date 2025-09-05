/**
 * User Onboarding E2E Tests
 * Tests the complete user registration and onboarding flow
 */

describe('User Onboarding Flow', () => {
  beforeEach(() => {
    // Clean slate for each test
    cy.task('cleanDatabase');
    cy.visit('/');
  });

  describe('Creator Registration Flow', () => {
    it('should complete creator registration and onboarding successfully', () => {
      // Step 1: Navigate to registration
      cy.get('[data-cy="get-started-button"]').click();
      cy.get('[data-cy="creator-signup-button"]').click();

      // Step 2: Fill registration form
      cy.get('[data-cy="email-input"]').type('creator@example.com');
      cy.get('[data-cy="password-input"]').type('SecurePassword123!');
      cy.get('[data-cy="confirm-password-input"]').type('SecurePassword123!');
      cy.get('[data-cy="first-name-input"]').type('Jane');
      cy.get('[data-cy="last-name-input"]').type('Creator');
      cy.get('[data-cy="username-input"]').type('janecreator');

      // Accept terms and conditions
      cy.get('[data-cy="terms-checkbox"]').check();
      cy.get('[data-cy="privacy-checkbox"]').check();

      // Submit registration
      cy.get('[data-cy="register-button"]').click();

      // Step 3: Verify email verification screen
      cy.contains('Check your email').should('be.visible');
      cy.contains('We sent a verification link to creator@example.com').should('be.visible');

      // Simulate email verification (in real test, you'd check actual email)
      cy.task('generateTestUser', 'creator').then((userData) => {
        cy.visit(`/verify-email?token=${userData.verificationToken}`);
      });

      // Step 4: Complete profile setup
      cy.url().should('include', '/onboarding');
      cy.contains('Welcome to Creator Market!').should('be.visible');

      // Basic info
      cy.get('[data-cy="display-name-input"]').type('Jane the Creator');
      cy.get('[data-cy="bio-textarea"]').type('I create amazing content about lifestyle and tech.');
      cy.get('[data-cy="location-input"]').type('San Francisco, CA');

      // Select categories
      cy.get('[data-cy="category-tech"]').click();
      cy.get('[data-cy="category-lifestyle"]').click();

      cy.get('[data-cy="continue-button"]').click();

      // Step 5: Social media connection
      cy.contains('Connect Your Social Accounts').should('be.visible');

      // Connect Instagram (mocked)
      cy.get('[data-cy="connect-instagram"]').click();
      cy.url().should('include', 'instagram.com/oauth');
      
      // Mock successful Instagram connection
      cy.window().then((win) => {
        win.postMessage({
          type: 'INSTAGRAM_AUTH_SUCCESS',
          data: {
            handle: '@janecreator',
            followers: 15000,
            engagementRate: 4.2
          }
        }, '*');
      });

      // Verify connection success
      cy.contains('Instagram Connected').should('be.visible');
      cy.contains('@janecreator').should('be.visible');
      cy.contains('15,000 followers').should('be.visible');

      // Connect TikTok (optional)
      cy.get('[data-cy="connect-tiktok"]').click();
      cy.window().then((win) => {
        win.postMessage({
          type: 'TIKTOK_AUTH_SUCCESS',
          data: {
            handle: '@janecreator',
            followers: 25000,
            engagementRate: 6.8
          }
        }, '*');
      });

      cy.get('[data-cy="continue-button"]').click();

      // Step 6: Rate setting
      cy.contains('Set Your Rates').should('be.visible');

      cy.get('[data-cy="post-rate-input"]').clear().type('500');
      cy.get('[data-cy="story-rate-input"]').clear().type('200');
      cy.get('[data-cy="video-rate-input"]').clear().type('1000');

      cy.get('[data-cy="continue-button"]').click();

      // Step 7: Profile review
      cy.contains('Review Your Profile').should('be.visible');

      // Verify all information is displayed correctly
      cy.contains('Jane the Creator').should('be.visible');
      cy.contains('I create amazing content about lifestyle and tech.').should('be.visible');
      cy.contains('San Francisco, CA').should('be.visible');
      cy.contains('Tech, Lifestyle').should('be.visible');
      cy.contains('@janecreator').should('be.visible');
      cy.contains('15,000 followers').should('be.visible');
      cy.contains('$500').should('be.visible'); // Post rate

      // Complete onboarding
      cy.get('[data-cy="complete-onboarding"]').click();

      // Step 8: Verify successful onboarding
      cy.url().should('include', '/dashboard');
      cy.contains('Welcome to your dashboard, Jane!').should('be.visible');

      // Check navigation is available
      cy.get('[data-cy="discover-tab"]').should('be.visible');
      cy.get('[data-cy="matches-tab"]').should('be.visible');
      cy.get('[data-cy="chat-tab"]').should('be.visible');
      cy.get('[data-cy="profile-tab"]').should('be.visible');

      // Verify profile is saved
      cy.get('[data-cy="profile-tab"]').click();
      cy.contains('Jane the Creator').should('be.visible');
      cy.contains('Creator').should('be.visible');
    });

    it('should handle registration validation errors', () => {
      cy.get('[data-cy="get-started-button"]').click();
      cy.get('[data-cy="creator-signup-button"]').click();

      // Try to submit empty form
      cy.get('[data-cy="register-button"]').click();

      // Check validation errors
      cy.contains('Email is required').should('be.visible');
      cy.contains('Password is required').should('be.visible');
      cy.contains('First name is required').should('be.visible');
      cy.contains('Last name is required').should('be.visible');
      cy.contains('Username is required').should('be.visible');

      // Test email validation
      cy.get('[data-cy="email-input"]').type('invalid-email');
      cy.get('[data-cy="register-button"]').click();
      cy.contains('Please enter a valid email address').should('be.visible');

      // Test password validation
      cy.get('[data-cy="email-input"]').clear().type('test@example.com');
      cy.get('[data-cy="password-input"]').type('weak');
      cy.get('[data-cy="register-button"]').click();
      cy.contains('Password must be at least 8 characters').should('be.visible');

      // Test password confirmation
      cy.get('[data-cy="password-input"]').clear().type('SecurePassword123!');
      cy.get('[data-cy="confirm-password-input"]').type('DifferentPassword123!');
      cy.get('[data-cy="register-button"]').click();
      cy.contains('Passwords do not match').should('be.visible');

      // Test terms acceptance
      cy.get('[data-cy="confirm-password-input"]').clear().type('SecurePassword123!');
      cy.get('[data-cy="first-name-input"]').type('Test');
      cy.get('[data-cy="last-name-input"]').type('User');
      cy.get('[data-cy="username-input"]').type('testuser');
      cy.get('[data-cy="register-button"]').click();
      cy.contains('You must accept the terms and conditions').should('be.visible');
    });

    it('should handle existing email registration', () => {
      // Create a user first
      cy.task('generateTestUser', 'creator').then((userData) => {
        cy.get('[data-cy="get-started-button"]').click();
        cy.get('[data-cy="creator-signup-button"]').click();

        // Try to register with existing email
        cy.get('[data-cy="email-input"]').type(userData.email);
        cy.get('[data-cy="password-input"]').type('SecurePassword123!');
        cy.get('[data-cy="confirm-password-input"]').type('SecurePassword123!');
        cy.get('[data-cy="first-name-input"]').type('Test');
        cy.get('[data-cy="last-name-input"]').type('User');
        cy.get('[data-cy="username-input"]').type('testuser2');
        cy.get('[data-cy="terms-checkbox"]').check();
        cy.get('[data-cy="privacy-checkbox"]').check();
        cy.get('[data-cy="register-button"]').click();

        // Should show error
        cy.contains('Email already exists').should('be.visible');
      });
    });
  });

  describe('Brand Registration Flow', () => {
    it('should complete brand registration and onboarding successfully', () => {
      // Step 1: Navigate to brand registration
      cy.get('[data-cy="get-started-button"]').click();
      cy.get('[data-cy="brand-signup-button"]').click();

      // Step 2: Fill registration form
      cy.get('[data-cy="email-input"]').type('brand@example.com');
      cy.get('[data-cy="password-input"]').type('SecurePassword123!');
      cy.get('[data-cy="confirm-password-input"]').type('SecurePassword123!');
      cy.get('[data-cy="first-name-input"]').type('John');
      cy.get('[data-cy="last-name-input"]').type('Brand');
      cy.get('[data-cy="username-input"]').type('johnbrand');
      cy.get('[data-cy="terms-checkbox"]').check();
      cy.get('[data-cy="privacy-checkbox"]').check();
      cy.get('[data-cy="register-button"]').click();

      // Step 3: Verify email and proceed to onboarding
      cy.task('generateTestUser', 'brand').then((userData) => {
        cy.visit(`/verify-email?token=${userData.verificationToken}`);
      });

      // Step 4: Company information
      cy.url().should('include', '/onboarding');
      cy.contains('Tell us about your company').should('be.visible');

      cy.get('[data-cy="company-name-input"]').type('TechCorp Inc.');
      cy.get('[data-cy="company-description-textarea"]').type('We create innovative tech products for modern consumers.');
      cy.get('[data-cy="website-input"]').type('https://techcorp.com');
      
      // Select industry
      cy.get('[data-cy="industry-select"]').click();
      cy.get('[data-cy="industry-tech"]').click();

      // Select company size
      cy.get('[data-cy="company-size-select"]').click();
      cy.get('[data-cy="size-medium"]').click();

      cy.get('[data-cy="continue-button"]').click();

      // Step 5: Target audience
      cy.contains('Define Your Target Audience').should('be.visible');

      // Age range
      cy.get('[data-cy="age-min-input"]').clear().type('18');
      cy.get('[data-cy="age-max-input"]').clear().type('35');

      // Interests
      cy.get('[data-cy="interest-tech"]').click();
      cy.get('[data-cy="interest-lifestyle"]').click();
      cy.get('[data-cy="interest-gaming"]').click();

      // Preferred platforms
      cy.get('[data-cy="platform-instagram"]').click();
      cy.get('[data-cy="platform-tiktok"]').click();

      cy.get('[data-cy="continue-button"]').click();

      // Step 6: Budget setting
      cy.contains('Set Your Campaign Budget').should('be.visible');

      cy.get('[data-cy="min-budget-input"]').clear().type('1000');
      cy.get('[data-cy="max-budget-input"]').clear().type('10000');
      cy.get('[data-cy="currency-select"]').select('USD');

      cy.get('[data-cy="continue-button"]').click();

      // Step 7: Review and complete
      cy.contains('Review Your Company Profile').should('be.visible');

      // Verify information
      cy.contains('TechCorp Inc.').should('be.visible');
      cy.contains('We create innovative tech products').should('be.visible');
      cy.contains('Tech').should('be.visible');
      cy.contains('18-35').should('be.visible');
      cy.contains('$1,000 - $10,000').should('be.visible');

      cy.get('[data-cy="complete-onboarding"]').click();

      // Step 8: Verify successful onboarding
      cy.url().should('include', '/dashboard');
      cy.contains('Welcome to your dashboard, John!').should('be.visible');

      // Check brand-specific navigation
      cy.get('[data-cy="discover-tab"]').should('be.visible');
      cy.get('[data-cy="campaigns-tab"]').should('be.visible');
      cy.get('[data-cy="chat-tab"]').should('be.visible');
      cy.get('[data-cy="profile-tab"]').should('be.visible');
    });
  });

  describe('Onboarding Navigation', () => {
    it('should allow users to go back and forth through onboarding steps', () => {
      // Start creator onboarding
      cy.task('generateTestUser', 'creator').then((userData) => {
        cy.visit(`/onboarding?user=${userData.id}`);
      });

      // Step 1: Basic info
      cy.get('[data-cy="display-name-input"]').type('Test Creator');
      cy.get('[data-cy="continue-button"]').click();

      // Step 2: Social media - go back
      cy.get('[data-cy="back-button"]').click();

      // Should be back on step 1
      cy.get('[data-cy="display-name-input"]').should('have.value', 'Test Creator');

      // Continue forward again
      cy.get('[data-cy="continue-button"]').click();

      // Should be on step 2
      cy.contains('Connect Your Social Accounts').should('be.visible');
    });

    it('should save progress during onboarding', () => {
      cy.task('generateTestUser', 'creator').then((userData) => {
        cy.visit(`/onboarding?user=${userData.id}`);

        // Fill out first step
        cy.get('[data-cy="display-name-input"]').type('Test Creator');
        cy.get('[data-cy="bio-textarea"]').type('Test bio');

        // Simulate page refresh
        cy.reload();

        // Data should still be there
        cy.get('[data-cy="display-name-input"]').should('have.value', 'Test Creator');
        cy.get('[data-cy="bio-textarea"]').should('have.value', 'Test bio');
      });
    });

    it('should show progress indicator', () => {
      cy.task('generateTestUser', 'creator').then((userData) => {
        cy.visit(`/onboarding?user=${userData.id}`);

        // Should show progress
        cy.get('[data-cy="progress-bar"]').should('be.visible');
        cy.get('[data-cy="step-indicator"]').should('contain', '1 of 5');

        // Go to next step
        cy.get('[data-cy="display-name-input"]').type('Test');
        cy.get('[data-cy="continue-button"]').click();

        // Progress should update
        cy.get('[data-cy="step-indicator"]').should('contain', '2 of 5');
      });
    });
  });

  describe('Accessibility', () => {
    it('should be keyboard navigable', () => {
      cy.visit('/');
      
      // Tab through main elements
      cy.get('body').tab();
      cy.focused().should('have.attr', 'data-cy', 'get-started-button');
      
      cy.focused().tab();
      cy.focused().should('have.attr', 'data-cy', 'login-button');
    });

    it('should have proper ARIA labels', () => {
      cy.get('[data-cy="get-started-button"]').click();
      
      // Check form accessibility
      cy.get('[data-cy="email-input"]').should('have.attr', 'aria-label');
      cy.get('[data-cy="password-input"]').should('have.attr', 'aria-label');
      cy.get('[data-cy="register-button"]').should('have.attr', 'aria-label');
    });

    it('should announce form errors to screen readers', () => {
      cy.get('[data-cy="get-started-button"]').click();
      cy.get('[data-cy="creator-signup-button"]').click();
      
      // Submit empty form
      cy.get('[data-cy="register-button"]').click();
      
      // Error messages should have proper ARIA attributes
      cy.get('[data-cy="email-error"]').should('have.attr', 'role', 'alert');
      cy.get('[data-cy="password-error"]').should('have.attr', 'role', 'alert');
    });
  });

  describe('Performance', () => {
    it('should load onboarding steps quickly', () => {
      cy.task('generateTestUser', 'creator').then((userData) => {
        const startTime = Date.now();
        
        cy.visit(`/onboarding?user=${userData.id}`);
        
        cy.get('[data-cy="display-name-input"]').should('be.visible').then(() => {
          const loadTime = Date.now() - startTime;
          expect(loadTime).to.be.lessThan(3000); // Less than 3 seconds
        });
      });
    });

    it('should handle slow network gracefully', () => {
      // Simulate slow network
      cy.intercept('POST', '/api/onboarding/**', {
        delay: 2000,
        statusCode: 200,
        body: { success: true }
      }).as('slowOnboarding');

      cy.task('generateTestUser', 'creator').then((userData) => {
        cy.visit(`/onboarding?user=${userData.id}`);
        
        cy.get('[data-cy="display-name-input"]').type('Test');
        cy.get('[data-cy="continue-button"]').click();
        
        // Should show loading state
        cy.get('[data-cy="loading-spinner"]').should('be.visible');
        
        cy.wait('@slowOnboarding');
        
        // Should proceed to next step
        cy.contains('Connect Your Social Accounts').should('be.visible');
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors gracefully', () => {
      // Simulate network error
      cy.intercept('POST', '/api/register', {
        statusCode: 500,
        body: { error: 'Internal server error' }
      }).as('registerError');

      cy.get('[data-cy="get-started-button"]').click();
      cy.get('[data-cy="creator-signup-button"]').click();

      // Fill and submit form
      cy.get('[data-cy="email-input"]').type('test@example.com');
      cy.get('[data-cy="password-input"]').type('SecurePassword123!');
      cy.get('[data-cy="confirm-password-input"]').type('SecurePassword123!');
      cy.get('[data-cy="first-name-input"]').type('Test');
      cy.get('[data-cy="last-name-input"]').type('User');
      cy.get('[data-cy="username-input"]').type('testuser');
      cy.get('[data-cy="terms-checkbox"]').check();
      cy.get('[data-cy="privacy-checkbox"]').check();
      cy.get('[data-cy="register-button"]').click();

      cy.wait('@registerError');

      // Should show error message
      cy.contains('Something went wrong. Please try again.').should('be.visible');
      
      // Should allow retry
      cy.get('[data-cy="retry-button"]').should('be.visible');
    });

    it('should handle social media connection failures', () => {
      cy.task('generateTestUser', 'creator').then((userData) => {
        cy.visit(`/onboarding/social?user=${userData.id}`);

        // Mock Instagram connection failure
        cy.get('[data-cy="connect-instagram"]').click();
        
        cy.window().then((win) => {
          win.postMessage({
            type: 'INSTAGRAM_AUTH_ERROR',
            error: 'Connection failed'
          }, '*');
        });

        // Should show error and allow retry
        cy.contains('Failed to connect to Instagram').should('be.visible');
        cy.get('[data-cy="retry-instagram"]').should('be.visible');
      });
    });
  });
});