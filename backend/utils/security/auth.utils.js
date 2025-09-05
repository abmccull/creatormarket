const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const securityConfig = require('../../config/security.config');

class AuthUtils {
  /**
   * Hash a password using bcrypt with configured salt rounds
   * @param {string} password - Plain text password
   * @returns {Promise<string>} Hashed password
   */
  static async hashPassword(password) {
    if (!password || typeof password !== 'string') {
      throw new Error('Invalid password provided');
    }
    
    const saltRounds = securityConfig.password.bcryptRounds;
    return await bcrypt.hash(password, saltRounds);
  }

  /**
   * Compare a plain text password with a hashed password
   * @param {string} password - Plain text password
   * @param {string} hash - Hashed password
   * @returns {Promise<boolean>} True if passwords match
   */
  static async comparePassword(password, hash) {
    if (!password || !hash) {
      return false;
    }
    
    return await bcrypt.compare(password, hash);
  }

  /**
   * Validate password strength based on configured policy
   * @param {string} password - Password to validate
   * @param {object} userInfo - User information to check against
   * @returns {object} Validation result with isValid and errors
   */
  static validatePasswordStrength(password, userInfo = {}) {
    const errors = [];
    const policy = securityConfig.password;
    
    if (!password) {
      return { isValid: false, errors: ['Password is required'] };
    }
    
    // Length checks
    if (password.length < policy.minLength) {
      errors.push(`Password must be at least ${policy.minLength} characters long`);
    }
    
    if (password.length > policy.maxLength) {
      errors.push(`Password must not exceed ${policy.maxLength} characters`);
    }
    
    // Character requirements
    if (policy.requireUppercase && !/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    
    if (policy.requireLowercase && !/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    
    if (policy.requireNumbers && !/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    
    if (policy.requireSpecialChars) {
      const specialCharsRegex = new RegExp(`[${policy.specialChars.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, '\\$&')}]`);
      if (!specialCharsRegex.test(password)) {
        errors.push('Password must contain at least one special character');
      }
    }
    
    // Check for common passwords
    if (policy.preventCommonPasswords) {
      const commonPasswords = ['password', '123456', 'password123', 'admin', 'letmein', 'qwerty'];
      if (commonPasswords.includes(password.toLowerCase())) {
        errors.push('Password is too common, please choose a stronger password');
      }
    }
    
    // Check for user info in password
    if (policy.preventUserInfoInPassword) {
      const userFields = [userInfo.email, userInfo.username, userInfo.firstName, userInfo.lastName]
        .filter(Boolean)
        .map(field => field.toLowerCase());
      
      const lowerPassword = password.toLowerCase();
      for (const field of userFields) {
        if (field && lowerPassword.includes(field)) {
          errors.push('Password should not contain personal information');
          break;
        }
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      score: this.calculatePasswordScore(password)
    };
  }

  /**
   * Calculate password strength score (0-100)
   * @param {string} password - Password to score
   * @returns {number} Strength score
   */
  static calculatePasswordScore(password) {
    let score = 0;
    
    // Length bonus
    score += Math.min(password.length * 2, 30);
    
    // Character variety bonus
    if (/[a-z]/.test(password)) score += 10;
    if (/[A-Z]/.test(password)) score += 10;
    if (/\d/.test(password)) score += 10;
    if (/[^a-zA-Z\d]/.test(password)) score += 15;
    
    // Pattern penalty
    if (/(.)\1{2,}/.test(password)) score -= 10; // Repeated characters
    if (/^[a-zA-Z]+$/.test(password)) score -= 5; // Only letters
    if (/^\d+$/.test(password)) score -= 5; // Only numbers
    
    // Complexity bonus
    const uniqueChars = new Set(password).size;
    score += Math.min(uniqueChars * 2, 25);
    
    return Math.max(0, Math.min(100, score));
  }

  /**
   * Generate JWT access token
   * @param {object} payload - Token payload
   * @returns {string} JWT token
   */
  static generateAccessToken(payload) {
    const config = securityConfig.jwt;
    
    return jwt.sign(
      payload,
      config.accessTokenSecret,
      {
        expiresIn: config.accessTokenExpiry,
        algorithm: config.algorithm,
        issuer: config.issuer,
        audience: config.audience
      }
    );
  }

  /**
   * Generate JWT refresh token
   * @param {object} payload - Token payload
   * @returns {string} JWT refresh token
   */
  static generateRefreshToken(payload) {
    const config = securityConfig.jwt;
    
    return jwt.sign(
      payload,
      config.refreshTokenSecret,
      {
        expiresIn: config.refreshTokenExpiry,
        algorithm: config.algorithm,
        issuer: config.issuer,
        audience: config.audience
      }
    );
  }

  /**
   * Verify JWT access token
   * @param {string} token - JWT token to verify
   * @returns {object|null} Decoded token or null if invalid
   */
  static verifyAccessToken(token) {
    try {
      const config = securityConfig.jwt;
      
      return jwt.verify(token, config.accessTokenSecret, {
        algorithms: [config.algorithm],
        issuer: config.issuer,
        audience: config.audience
      });
    } catch (error) {
      return null;
    }
  }

  /**
   * Verify JWT refresh token
   * @param {string} token - JWT refresh token to verify
   * @returns {object|null} Decoded token or null if invalid
   */
  static verifyRefreshToken(token) {
    try {
      const config = securityConfig.jwt;
      
      return jwt.verify(token, config.refreshTokenSecret, {
        algorithms: [config.algorithm],
        issuer: config.issuer,
        audience: config.audience
      });
    } catch (error) {
      return null;
    }
  }

  /**
   * Generate secure random token
   * @param {number} length - Token length in bytes
   * @returns {string} Hex encoded random token
   */
  static generateSecureToken(length = 32) {
    return crypto.randomBytes(length).toString('hex');
  }

  /**
   * Generate password reset token
   * @returns {object} Token and expiry time
   */
  static generatePasswordResetToken() {
    const token = this.generateSecureToken(32);
    const expiry = new Date(Date.now() + securityConfig.password.passwordResetTokenExpiry);
    
    return {
      token,
      expiry,
      hash: this.hashToken(token)
    };
  }

  /**
   * Hash a token for secure storage
   * @param {string} token - Token to hash
   * @returns {string} Hashed token
   */
  static hashToken(token) {
    return crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');
  }

  /**
   * Generate 2FA secret
   * @param {string} userEmail - User's email for identification
   * @returns {object} Secret and QR code URL
   */
  static async generate2FASecret(userEmail) {
    const config = securityConfig.twoFactor;
    
    const secret = speakeasy.generateSecret({
      name: `${config.issuer} (${userEmail})`,
      issuer: config.issuer,
      algorithm: config.algorithm
    });
    
    const qrCodeUrl = await qrcode.toDataURL(secret.otpauth_url);
    
    return {
      secret: secret.base32,
      qrCode: qrCodeUrl,
      backupCodes: this.generateBackupCodes(config.backupCodesCount)
    };
  }

  /**
   * Verify 2FA token
   * @param {string} token - 2FA token
   * @param {string} secret - User's 2FA secret
   * @returns {boolean} True if token is valid
   */
  static verify2FAToken(token, secret) {
    const config = securityConfig.twoFactor;
    
    return speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      digits: config.digits,
      period: config.period,
      window: config.window,
      algorithm: config.algorithm
    });
  }

  /**
   * Generate backup codes for 2FA
   * @param {number} count - Number of codes to generate
   * @returns {array} Array of backup codes
   */
  static generateBackupCodes(count = 10) {
    const codes = [];
    
    for (let i = 0; i < count; i++) {
      codes.push(this.generateSecureToken(4).toUpperCase());
    }
    
    return codes;
  }

  /**
   * Extract bearer token from authorization header
   * @param {string} authHeader - Authorization header
   * @returns {string|null} Token or null
   */
  static extractBearerToken(authHeader) {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    
    return authHeader.substring(7);
  }

  /**
   * Generate API key
   * @returns {object} API key and metadata
   */
  static generateApiKey() {
    const key = `cm_${this.generateSecureToken(32)}`;
    const secret = this.generateSecureToken(64);
    
    return {
      key,
      secret,
      hash: this.hashToken(key),
      createdAt: new Date()
    };
  }

  /**
   * Sign API request
   * @param {string} secret - API secret
   * @param {string} timestamp - Request timestamp
   * @param {string} body - Request body
   * @returns {string} Signature
   */
  static signApiRequest(secret, timestamp, body = '') {
    const message = `${timestamp}.${body}`;
    
    return crypto
      .createHmac('sha256', secret)
      .update(message)
      .digest('hex');
  }

  /**
   * Verify API request signature
   * @param {string} signature - Provided signature
   * @param {string} secret - API secret
   * @param {string} timestamp - Request timestamp
   * @param {string} body - Request body
   * @returns {boolean} True if signature is valid
   */
  static verifyApiSignature(signature, secret, timestamp, body = '') {
    const expectedSignature = this.signApiRequest(secret, timestamp, body);
    
    // Use timing-safe comparison
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  }
}

module.exports = AuthUtils;