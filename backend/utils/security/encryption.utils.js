const crypto = require('crypto');
const CryptoJS = require('crypto-js');
const securityConfig = require('../../config/security.config');

class EncryptionUtils {
  /**
   * Encrypt sensitive data using AES-256-GCM
   * @param {string} text - Plain text to encrypt
   * @param {string} masterKey - Master encryption key
   * @returns {object} Encrypted data with IV, auth tag, and salt
   */
  static encrypt(text, masterKey = process.env.ENCRYPTION_KEY) {
    if (!text) {
      throw new Error('No text provided for encryption');
    }
    
    if (!masterKey) {
      throw new Error('No encryption key provided');
    }
    
    const config = securityConfig.encryption;
    
    // Generate salt for key derivation
    const salt = crypto.randomBytes(config.saltLength);
    
    // Derive key from master key and salt
    const key = crypto.pbkdf2Sync(
      masterKey,
      salt,
      config.iterations,
      32,
      'sha256'
    );
    
    // Generate initialization vector
    const iv = crypto.randomBytes(config.ivLength);
    
    // Create cipher
    const cipher = crypto.createCipheriv(config.algorithm, key, iv);
    
    // Encrypt the text
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    // Get the auth tag for GCM
    const authTag = cipher.getAuthTag();
    
    return {
      encrypted,
      salt: salt.toString('hex'),
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex'),
      algorithm: config.algorithm
    };
  }

  /**
   * Decrypt data encrypted with AES-256-GCM
   * @param {object} encryptedData - Object containing encrypted data, IV, auth tag, and salt
   * @param {string} masterKey - Master encryption key
   * @returns {string} Decrypted plain text
   */
  static decrypt(encryptedData, masterKey = process.env.ENCRYPTION_KEY) {
    if (!encryptedData || !encryptedData.encrypted) {
      throw new Error('Invalid encrypted data provided');
    }
    
    if (!masterKey) {
      throw new Error('No decryption key provided');
    }
    
    const config = securityConfig.encryption;
    
    // Convert hex strings back to buffers
    const salt = Buffer.from(encryptedData.salt, 'hex');
    const iv = Buffer.from(encryptedData.iv, 'hex');
    const authTag = Buffer.from(encryptedData.authTag, 'hex');
    
    // Derive key from master key and salt
    const key = crypto.pbkdf2Sync(
      masterKey,
      salt,
      config.iterations,
      32,
      'sha256'
    );
    
    // Create decipher
    const decipher = crypto.createDecipheriv(
      encryptedData.algorithm || config.algorithm,
      key,
      iv
    );
    
    // Set auth tag for GCM
    decipher.setAuthTag(authTag);
    
    // Decrypt the data
    let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }

  /**
   * Encrypt field-level data for database storage
   * @param {any} value - Value to encrypt (will be JSON stringified)
   * @returns {string} Encrypted string for database storage
   */
  static encryptField(value) {
    if (value === null || value === undefined) {
      return null;
    }
    
    const jsonString = JSON.stringify(value);
    const encrypted = this.encrypt(jsonString);
    
    // Combine all encryption data into a single string for storage
    return JSON.stringify(encrypted);
  }

  /**
   * Decrypt field-level data from database
   * @param {string} encryptedString - Encrypted string from database
   * @returns {any} Decrypted original value
   */
  static decryptField(encryptedString) {
    if (!encryptedString) {
      return null;
    }
    
    try {
      const encryptedData = JSON.parse(encryptedString);
      const decrypted = this.decrypt(encryptedData);
      return JSON.parse(decrypted);
    } catch (error) {
      console.error('Failed to decrypt field:', error.message);
      return null;
    }
  }

  /**
   * Hash data using SHA-256 (one-way, non-reversible)
   * @param {string} data - Data to hash
   * @returns {string} SHA-256 hash
   */
  static hash(data) {
    return crypto
      .createHash('sha256')
      .update(data)
      .digest('hex');
  }

  /**
   * Create HMAC signature
   * @param {string} data - Data to sign
   * @param {string} secret - Secret key
   * @returns {string} HMAC signature
   */
  static hmac(data, secret) {
    return crypto
      .createHmac('sha256', secret)
      .update(data)
      .digest('hex');
  }

  /**
   * Mask sensitive data for logging
   * @param {string} data - Sensitive data
   * @param {number} visibleChars - Number of characters to show
   * @returns {string} Masked data
   */
  static maskSensitiveData(data, visibleChars = 4) {
    if (!data || data.length <= visibleChars) {
      return '****';
    }
    
    const dataStr = String(data);
    const maskLength = Math.max(dataStr.length - visibleChars, 0);
    const masked = '*'.repeat(maskLength) + dataStr.slice(-visibleChars);
    
    return masked;
  }

  /**
   * Encrypt PII data for GDPR compliance
   * @param {object} piiData - Object containing PII fields
   * @returns {object} Object with encrypted PII fields
   */
  static encryptPII(piiData) {
    const encryptedPII = {};
    const piiFields = ['email', 'phone', 'ssn', 'dateOfBirth', 'address', 'creditCard'];
    
    for (const [key, value] of Object.entries(piiData)) {
      if (piiFields.includes(key) && value) {
        encryptedPII[key] = this.encryptField(value);
      } else {
        encryptedPII[key] = value;
      }
    }
    
    return encryptedPII;
  }

  /**
   * Decrypt PII data
   * @param {object} encryptedPII - Object with encrypted PII fields
   * @returns {object} Object with decrypted PII fields
   */
  static decryptPII(encryptedPII) {
    const decryptedPII = {};
    const piiFields = ['email', 'phone', 'ssn', 'dateOfBirth', 'address', 'creditCard'];
    
    for (const [key, value] of Object.entries(encryptedPII)) {
      if (piiFields.includes(key) && value) {
        decryptedPII[key] = this.decryptField(value);
      } else {
        decryptedPII[key] = value;
      }
    }
    
    return decryptedPII;
  }

  /**
   * Generate encryption key
   * @param {number} length - Key length in bytes
   * @returns {string} Base64 encoded encryption key
   */
  static generateEncryptionKey(length = 32) {
    return crypto.randomBytes(length).toString('base64');
  }

  /**
   * Anonymize data for GDPR right to be forgotten
   * @param {object} data - Data to anonymize
   * @returns {object} Anonymized data
   */
  static anonymizeData(data) {
    const anonymized = { ...data };
    
    // Replace PII with anonymized values
    if (anonymized.email) {
      anonymized.email = `anon_${this.hash(anonymized.email).substring(0, 8)}@anonymous.com`;
    }
    
    if (anonymized.firstName) {
      anonymized.firstName = 'Anonymous';
    }
    
    if (anonymized.lastName) {
      anonymized.lastName = 'User';
    }
    
    if (anonymized.phone) {
      anonymized.phone = '000-000-0000';
    }
    
    if (anonymized.address) {
      anonymized.address = 'Anonymized';
    }
    
    if (anonymized.dateOfBirth) {
      anonymized.dateOfBirth = '1900-01-01';
    }
    
    // Add anonymization timestamp
    anonymized.anonymizedAt = new Date();
    anonymized.isAnonymized = true;
    
    return anonymized;
  }

  /**
   * Encrypt file content
   * @param {Buffer} buffer - File buffer
   * @param {string} masterKey - Encryption key
   * @returns {Buffer} Encrypted file buffer
   */
  static encryptFile(buffer, masterKey = process.env.ENCRYPTION_KEY) {
    const config = securityConfig.encryption;
    
    // Generate salt and derive key
    const salt = crypto.randomBytes(config.saltLength);
    const key = crypto.pbkdf2Sync(
      masterKey,
      salt,
      config.iterations,
      32,
      'sha256'
    );
    
    // Generate IV
    const iv = crypto.randomBytes(config.ivLength);
    
    // Create cipher
    const cipher = crypto.createCipheriv(config.algorithm, key, iv);
    
    // Encrypt the buffer
    const encrypted = Buffer.concat([
      cipher.update(buffer),
      cipher.final()
    ]);
    
    // Get auth tag
    const authTag = cipher.getAuthTag();
    
    // Combine salt, iv, authTag, and encrypted data
    return Buffer.concat([
      salt,
      iv,
      authTag,
      encrypted
    ]);
  }

  /**
   * Decrypt file content
   * @param {Buffer} encryptedBuffer - Encrypted file buffer
   * @param {string} masterKey - Decryption key
   * @returns {Buffer} Decrypted file buffer
   */
  static decryptFile(encryptedBuffer, masterKey = process.env.ENCRYPTION_KEY) {
    const config = securityConfig.encryption;
    
    // Extract components
    const salt = encryptedBuffer.slice(0, config.saltLength);
    const iv = encryptedBuffer.slice(config.saltLength, config.saltLength + config.ivLength);
    const authTag = encryptedBuffer.slice(
      config.saltLength + config.ivLength,
      config.saltLength + config.ivLength + config.tagLength
    );
    const encrypted = encryptedBuffer.slice(
      config.saltLength + config.ivLength + config.tagLength
    );
    
    // Derive key
    const key = crypto.pbkdf2Sync(
      masterKey,
      salt,
      config.iterations,
      32,
      'sha256'
    );
    
    // Create decipher
    const decipher = crypto.createDecipheriv(config.algorithm, key, iv);
    decipher.setAuthTag(authTag);
    
    // Decrypt the buffer
    return Buffer.concat([
      decipher.update(encrypted),
      decipher.final()
    ]);
  }

  /**
   * Generate checksum for data integrity
   * @param {string|Buffer} data - Data to checksum
   * @returns {string} SHA-256 checksum
   */
  static generateChecksum(data) {
    const hash = crypto.createHash('sha256');
    hash.update(data);
    return hash.digest('hex');
  }

  /**
   * Verify data integrity using checksum
   * @param {string|Buffer} data - Data to verify
   * @param {string} checksum - Expected checksum
   * @returns {boolean} True if data is intact
   */
  static verifyChecksum(data, checksum) {
    const calculatedChecksum = this.generateChecksum(data);
    return crypto.timingSafeEqual(
      Buffer.from(calculatedChecksum),
      Buffer.from(checksum)
    );
  }
}

module.exports = EncryptionUtils;