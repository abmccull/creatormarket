const helmet = require('helmet');
const cors = require('cors');
const securityConfig = require('../../config/security.config');

class HeadersMiddleware {
  /**
   * Configure comprehensive security headers using Helmet
   */
  static configureHelmet() {
    return helmet({
      contentSecurityPolicy: {
        directives: securityConfig.csp.directives,
        reportOnly: false
      },
      crossOriginEmbedderPolicy: true,
      crossOriginOpenerPolicy: { policy: 'same-origin' },
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      dnsPrefetchControl: { allow: false },
      frameguard: { action: 'deny' },
      hidePoweredBy: true,
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
      },
      ieNoOpen: true,
      noSniff: true,
      originAgentCluster: true,
      permittedCrossDomainPolicies: false,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      xssFilter: true
    });
  }

  /**
   * Configure CORS with security best practices
   */
  static configureCORS() {
    return cors(securityConfig.cors);
  }

  /**
   * Add custom security headers
   */
  static addCustomHeaders() {
    return (req, res, next) => {
      // Add all custom security headers from config
      Object.entries(securityConfig.headers).forEach(([header, value]) => {
        res.setHeader(header, value);
      });
      
      // Add request ID for tracking
      const requestId = req.headers['x-request-id'] || require('uuid').v4();
      res.setHeader('X-Request-ID', requestId);
      req.requestId = requestId;
      
      // Add timestamp
      res.setHeader('X-Timestamp', Date.now().toString());
      
      // Feature Policy (now Permissions Policy)
      res.setHeader('Permissions-Policy', 
        'geolocation=(), microphone=(), camera=(), payment=(), usb=(), magnetometer=(), accelerometer=(), gyroscope=()');
      
      // Additional security headers
      res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
      res.setHeader('Expect-CT', 'max-age=86400, enforce');
      res.setHeader('X-Content-Security-Policy', "default-src 'self'");
      res.setHeader('X-WebKit-CSP', "default-src 'self'");
      
      next();
    };
  }

  /**
   * Configure Content Security Policy with reporting
   */
  static configureCSP() {
    return (req, res, next) => {
      const directives = securityConfig.csp.directives;
      const reportUri = securityConfig.csp.reportUri;
      
      // Build CSP string
      let cspString = Object.entries(directives)
        .filter(([key, value]) => value !== null)
        .map(([key, value]) => {
          const directiveName = key.replace(/([A-Z])/g, '-$1').toLowerCase();
          const directiveValue = Array.isArray(value) ? value.join(' ') : value;
          return `${directiveName} ${directiveValue}`;
        })
        .join('; ');
      
      // Add report URI if configured
      if (reportUri) {
        cspString += `; report-uri ${reportUri}`;
      }
      
      // Set CSP header
      res.setHeader('Content-Security-Policy', cspString);
      
      // Also set Report-Only header for testing
      if (process.env.CSP_REPORT_ONLY === 'true') {
        res.setHeader('Content-Security-Policy-Report-Only', cspString);
      }
      
      next();
    };
  }

  /**
   * Prevent clickjacking attacks
   */
  static preventClickjacking() {
    return (req, res, next) => {
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('Content-Security-Policy', "frame-ancestors 'none'");
      next();
    };
  }

  /**
   * Set cache control headers for security
   */
  static setCacheControl() {
    return (req, res, next) => {
      // Don't cache sensitive endpoints
      const sensitiveEndpoints = [
        '/api/auth',
        '/api/user',
        '/api/admin',
        '/api/agreements',
        '/api/payments'
      ];
      
      const isSensitive = sensitiveEndpoints.some(endpoint => 
        req.path.startsWith(endpoint)
      );
      
      if (isSensitive) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.setHeader('Surrogate-Control', 'no-store');
      } else {
        // Allow caching for public resources
        res.setHeader('Cache-Control', 'public, max-age=3600');
      }
      
      next();
    };
  }

  /**
   * HTTPS enforcement middleware
   */
  static enforceHTTPS() {
    return (req, res, next) => {
      // Skip in development
      if (process.env.NODE_ENV !== 'production') {
        return next();
      }
      
      // Check if request is already HTTPS
      if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
        return next();
      }
      
      // Redirect to HTTPS
      const httpsUrl = `https://${req.headers.host}${req.url}`;
      return res.redirect(301, httpsUrl);
    };
  }

  /**
   * Add security headers for API responses
   */
  static apiSecurityHeaders() {
    return (req, res, next) => {
      // Prevent MIME type sniffing
      res.setHeader('X-Content-Type-Options', 'nosniff');
      
      // Set content type for JSON responses
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      
      // Prevent IE from opening downloads
      res.setHeader('X-Download-Options', 'noopen');
      
      // Disable client-side caching for API responses
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      
      next();
    };
  }

  /**
   * Configure CORS preflight handling
   */
  static handlePreflight() {
    return (req, res, next) => {
      if (req.method === 'OPTIONS') {
        // Handle preflight requests
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 
          'Content-Type, Authorization, X-CSRF-Token, X-Request-ID, X-API-Key');
        res.setHeader('Access-Control-Max-Age', '86400'); // 24 hours
        res.status(204).send();
      } else {
        next();
      }
    };
  }

  /**
   * Remove sensitive headers from responses
   */
  static removeSensitiveHeaders() {
    return (req, res, next) => {
      // Remove headers that might leak information
      res.removeHeader('X-Powered-By');
      res.removeHeader('Server');
      res.removeHeader('X-AspNet-Version');
      res.removeHeader('X-AspNetMvc-Version');
      
      next();
    };
  }

  /**
   * Add security headers for file downloads
   */
  static fileDownloadHeaders() {
    return (req, res, next) => {
      // Check if this is a file download endpoint
      const isFileDownload = req.path.includes('/download') || 
                           req.path.includes('/export') ||
                           req.path.includes('/file');
      
      if (isFileDownload) {
        // Prevent XSS in file downloads
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Content-Disposition', 'attachment');
        
        // Sandbox PDFs and other potentially dangerous files
        if (req.path.endsWith('.pdf')) {
          res.setHeader('Content-Security-Policy', "sandbox");
        }
      }
      
      next();
    };
  }

  /**
   * Configure security headers for WebSocket connections
   */
  static websocketHeaders() {
    return (req, res, next) => {
      if (req.headers.upgrade === 'websocket') {
        // Set WebSocket-specific security headers
        res.setHeader('Content-Security-Policy', "connect-src 'self' wss:");
        res.setHeader('X-Frame-Options', 'DENY');
      }
      
      next();
    };
  }

  /**
   * Apply all security headers
   */
  static applyAll() {
    return [
      this.enforceHTTPS(),
      this.configureHelmet(),
      this.configureCORS(),
      this.addCustomHeaders(),
      this.configureCSP(),
      this.preventClickjacking(),
      this.setCacheControl(),
      this.apiSecurityHeaders(),
      this.removeSensitiveHeaders(),
      this.fileDownloadHeaders(),
      this.websocketHeaders()
    ];
  }

  /**
   * CSP violation report handler
   */
  static cspReportHandler() {
    return (req, res) => {
      if (req.body && req.body['csp-report']) {
        const report = req.body['csp-report'];
        
        // Log CSP violation
        console.warn('CSP Violation:', {
          documentUri: report['document-uri'],
          violatedDirective: report['violated-directive'],
          blockedUri: report['blocked-uri'],
          sourceFile: report['source-file'],
          lineNumber: report['line-number'],
          columnNumber: report['column-number']
        });
        
        // You could also send this to a monitoring service
        // Example: sendToMonitoring(report);
      }
      
      res.status(204).send();
    };
  }
}

module.exports = HeadersMiddleware;