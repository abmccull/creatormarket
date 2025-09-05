const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const crypto = require('crypto');
const fileType = require('file-type');
const sharp = require('sharp');
const securityConfig = require('../../config/security.config');

class UploadMiddleware {
  /**
   * Configure secure file storage
   */
  static configureStorage() {
    return multer.diskStorage({
      destination: async (req, file, cb) => {
        const uploadPath = securityConfig.upload.uploadPath;
        
        // Create upload directory if it doesn't exist
        try {
          await fs.mkdir(uploadPath, { recursive: true });
          
          // Create subdirectories based on file type
          const fileTypeDir = this.getFileTypeDirectory(file.mimetype);
          const fullPath = path.join(uploadPath, fileTypeDir);
          await fs.mkdir(fullPath, { recursive: true });
          
          cb(null, fullPath);
        } catch (error) {
          cb(error);
        }
      },
      filename: (req, file, cb) => {
        // Generate secure filename
        const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(16).toString('hex')}`;
        const sanitizedOriginalName = this.sanitizeFilename(file.originalname);
        const extension = path.extname(sanitizedOriginalName);
        const baseName = path.basename(sanitizedOriginalName, extension);
        
        // Construct secure filename
        const secureFilename = `${baseName}-${uniqueSuffix}${extension}`;
        
        cb(null, secureFilename);
      }
    });
  }

  /**
   * Get directory based on file type
   */
  static getFileTypeDirectory(mimetype) {
    const typeMap = {
      'image/': 'images',
      'application/pdf': 'documents',
      'application/msword': 'documents',
      'application/vnd.openxmlformats-officedocument': 'documents',
      'video/': 'videos',
      'audio/': 'audio'
    };
    
    for (const [prefix, dir] of Object.entries(typeMap)) {
      if (mimetype.startsWith(prefix)) {
        return dir;
      }
    }
    
    return 'misc';
  }

  /**
   * Sanitize filename to prevent directory traversal
   */
  static sanitizeFilename(filename) {
    // Remove any directory traversal patterns
    let sanitized = filename.replace(/[\/\\]/g, '');
    sanitized = sanitized.replace(/\.{2,}/g, '.');
    sanitized = sanitized.replace(/[^a-zA-Z0-9._-]/g, '_');
    
    // Limit filename length
    if (sanitized.length > 255) {
      const extension = path.extname(sanitized);
      const baseName = path.basename(sanitized, extension);
      sanitized = baseName.substring(0, 250 - extension.length) + extension;
    }
    
    return sanitized;
  }

  /**
   * File filter to validate file types
   */
  static fileFilter() {
    return async (req, file, cb) => {
      const config = securityConfig.upload;
      
      // Check file extension
      const fileExtension = path.extname(file.originalname).toLowerCase();
      if (!config.allowedExtensions.includes(fileExtension)) {
        return cb(new Error(`File extension ${fileExtension} is not allowed`), false);
      }
      
      // Check MIME type
      if (!config.allowedMimeTypes.includes(file.mimetype)) {
        return cb(new Error(`File type ${file.mimetype} is not allowed`), false);
      }
      
      // Additional security checks
      const sanitizedName = this.sanitizeFilename(file.originalname);
      if (sanitizedName !== file.originalname) {
        console.warn(`Filename sanitized from "${file.originalname}" to "${sanitizedName}"`);
        file.originalname = sanitizedName;
      }
      
      cb(null, true);
    };
  }

  /**
   * Create multer upload middleware
   */
  static createUploadMiddleware(fieldName = 'file', maxFiles = 1) {
    const config = securityConfig.upload;
    
    const upload = multer({
      storage: this.configureStorage(),
      fileFilter: this.fileFilter(),
      limits: {
        fileSize: config.maxFileSize,
        files: maxFiles,
        fields: 10,
        fieldNameSize: 100,
        fieldSize: 1024 * 1024, // 1MB for non-file fields
        headerPairs: 100
      }
    });
    
    if (maxFiles === 1) {
      return upload.single(fieldName);
    } else {
      return upload.array(fieldName, maxFiles);
    }
  }

  /**
   * Validate uploaded file content (post-upload)
   */
  static async validateFileContent() {
    return async (req, res, next) => {
      if (!req.file && !req.files) {
        return next();
      }
      
      const files = req.files || [req.file];
      
      try {
        for (const file of files) {
          // Verify file type by reading file signature
          const fileBuffer = await fs.readFile(file.path);
          const detectedType = await fileType.fromBuffer(fileBuffer);
          
          if (!detectedType) {
            await fs.unlink(file.path);
            return res.status(400).json({
              success: false,
              error: 'Unable to determine file type'
            });
          }
          
          // Check if detected MIME type matches declared MIME type
          if (detectedType.mime !== file.mimetype) {
            console.warn(`MIME type mismatch: declared ${file.mimetype}, detected ${detectedType.mime}`);
            
            // For security, reject the file
            await fs.unlink(file.path);
            return res.status(400).json({
              success: false,
              error: 'File type mismatch detected'
            });
          }
          
          // Additional checks for specific file types
          if (file.mimetype.startsWith('image/')) {
            const isValidImage = await this.validateImage(file.path);
            if (!isValidImage) {
              await fs.unlink(file.path);
              return res.status(400).json({
                success: false,
                error: 'Invalid or corrupted image file'
              });
            }
          }
          
          // Scan for malware if configured
          if (securityConfig.upload.scanForViruses) {
            const isSafe = await this.scanForMalware(file.path);
            if (!isSafe) {
              await fs.unlink(file.path);
              return res.status(400).json({
                success: false,
                error: 'File failed security scan'
              });
            }
          }
          
          // Add file metadata
          file.securityChecked = true;
          file.checksum = this.calculateChecksum(fileBuffer);
          file.uploadedAt = new Date();
        }
        
        next();
      } catch (error) {
        console.error('File validation error:', error);
        
        // Clean up files on error
        for (const file of files) {
          try {
            await fs.unlink(file.path);
          } catch (unlinkError) {
            console.error('Failed to delete file:', unlinkError);
          }
        }
        
        return res.status(500).json({
          success: false,
          error: 'File validation failed'
        });
      }
    };
  }

  /**
   * Validate image files
   */
  static async validateImage(filepath) {
    try {
      const metadata = await sharp(filepath).metadata();
      
      // Check for reasonable image dimensions
      if (metadata.width > 10000 || metadata.height > 10000) {
        console.warn('Image dimensions too large');
        return false;
      }
      
      // Check for reasonable file size to dimension ratio
      const stats = await fs.stat(filepath);
      const pixelCount = metadata.width * metadata.height;
      const bytesPerPixel = stats.size / pixelCount;
      
      // Suspicious if too compressed or too large
      if (bytesPerPixel < 0.1 || bytesPerPixel > 10) {
        console.warn('Suspicious image compression ratio');
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Image validation error:', error);
      return false;
    }
  }

  /**
   * Scan file for malware (placeholder - integrate with actual AV service)
   */
  static async scanForMalware(filepath) {
    try {
      // This is a placeholder for actual malware scanning
      // In production, integrate with services like:
      // - ClamAV
      // - VirusTotal API
      // - Windows Defender API
      // - Commercial AV solutions
      
      const stats = await fs.stat(filepath);
      
      // Basic heuristics (not a replacement for real AV)
      // Check for suspicious file patterns
      const fileBuffer = await fs.readFile(filepath);
      const fileContent = fileBuffer.toString('utf8', 0, Math.min(1000, fileBuffer.length));
      
      // Check for common malware signatures (very basic)
      const suspiciousPatterns = [
        /<script[^>]*>[\s\S]*?<\/script>/gi,
        /eval\s*\(/gi,
        /document\.write/gi,
        /window\.location/gi,
        /<iframe/gi,
        /base64_decode/gi,
        /shell_exec/gi,
        /system\s*\(/gi,
        /exec\s*\(/gi
      ];
      
      for (const pattern of suspiciousPatterns) {
        if (pattern.test(fileContent)) {
          console.warn('Suspicious pattern detected in file');
          return false;
        }
      }
      
      // Check for executable content in non-executable files
      const executableSignatures = [
        Buffer.from([0x4D, 0x5A]), // PE/COFF (Windows EXE)
        Buffer.from([0x7F, 0x45, 0x4C, 0x46]), // ELF (Linux)
        Buffer.from([0xCF, 0xFA, 0xED, 0xFE]), // Mach-O (macOS)
        Buffer.from([0xCA, 0xFE, 0xBA, 0xBE]), // Mach-O
        Buffer.from([0xFE, 0xED, 0xFA, 0xCE]), // Mach-O
        Buffer.from([0xFE, 0xED, 0xFA, 0xCF]) // Mach-O
      ];
      
      for (const signature of executableSignatures) {
        if (fileBuffer.slice(0, signature.length).equals(signature)) {
          console.warn('Executable signature detected in uploaded file');
          return false;
        }
      }
      
      return true;
    } catch (error) {
      console.error('Malware scan error:', error);
      // Fail closed - if scan fails, reject the file
      return false;
    }
  }

  /**
   * Calculate file checksum
   */
  static calculateChecksum(buffer) {
    return crypto
      .createHash('sha256')
      .update(buffer)
      .digest('hex');
  }

  /**
   * Create thumbnail for images
   */
  static async createThumbnail() {
    return async (req, res, next) => {
      if (!securityConfig.upload.createThumbnails) {
        return next();
      }
      
      if (!req.file && !req.files) {
        return next();
      }
      
      const files = req.files || [req.file];
      
      try {
        for (const file of files) {
          if (!file.mimetype.startsWith('image/')) {
            continue;
          }
          
          const thumbnailPath = file.path.replace(
            path.extname(file.path),
            `-thumb${path.extname(file.path)}`
          );
          
          await sharp(file.path)
            .resize(
              securityConfig.upload.thumbnailSize.width,
              securityConfig.upload.thumbnailSize.height,
              {
                fit: 'inside',
                withoutEnlargement: true
              }
            )
            .toFile(thumbnailPath);
          
          file.thumbnailPath = thumbnailPath;
        }
        
        next();
      } catch (error) {
        console.error('Thumbnail creation error:', error);
        // Don't fail the upload if thumbnail creation fails
        next();
      }
    };
  }

  /**
   * Clean up old uploads
   */
  static async cleanupOldUploads(daysToKeep = 30) {
    try {
      const uploadPath = securityConfig.upload.uploadPath;
      const cutoffTime = Date.now() - (daysToKeep * 24 * 60 * 60 * 1000);
      
      const files = await fs.readdir(uploadPath, { withFileTypes: true });
      
      for (const file of files) {
        if (file.isDirectory()) {
          // Recursively clean subdirectories
          const subPath = path.join(uploadPath, file.name);
          await this.cleanupDirectory(subPath, cutoffTime);
        }
      }
      
      console.log('Upload cleanup completed');
    } catch (error) {
      console.error('Upload cleanup error:', error);
    }
  }

  /**
   * Clean up directory
   */
  static async cleanupDirectory(dirPath, cutoffTime) {
    try {
      const files = await fs.readdir(dirPath);
      
      for (const file of files) {
        const filePath = path.join(dirPath, file);
        const stats = await fs.stat(filePath);
        
        if (stats.isFile() && stats.mtimeMs < cutoffTime) {
          await fs.unlink(filePath);
          console.log(`Deleted old upload: ${filePath}`);
        }
      }
    } catch (error) {
      console.error(`Error cleaning directory ${dirPath}:`, error);
    }
  }

  /**
   * Error handler for multer
   */
  static handleUploadError() {
    return (err, req, res, next) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            error: 'File size exceeds limit'
          });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
          return res.status(400).json({
            success: false,
            error: 'Too many files uploaded'
          });
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return res.status(400).json({
            success: false,
            error: 'Unexpected field name'
          });
        }
      }
      
      if (err) {
        return res.status(400).json({
          success: false,
          error: err.message || 'File upload failed'
        });
      }
      
      next();
    };
  }
}

module.exports = UploadMiddleware;