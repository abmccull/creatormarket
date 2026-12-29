const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { supabaseAdmin } = require('../config/database');
const config = require('../config/config');

class UserService {
  async createUser(userData) {
    const { email, password, role, firstName, lastName } = userData;
    
    // Hash password
    const passwordHash = await bcrypt.hash(password, config.security.bcryptRounds);
    
    // Create user ID
    const userId = uuidv4();
    
    try {
      // Insert user
      const { data: user, error: userError } = await supabaseAdmin
        .from('users')
        .insert({
          id: userId,
          email,
          password_hash: passwordHash,
          role
        })
        .select()
        .single();

      if (userError) throw userError;

      // Create role-specific profile
      if (role === 'creator') {
        const displayName = [firstName, lastName].filter(Boolean).join(' ').trim()
          || email.split('@')[0];
        const { error: creatorError } = await supabaseAdmin
          .from('creators')
          .insert({
            user_id: userId,
            display_name: displayName,
            bio: null,
            youtube_channel_id: null,
            tiktok_username: null,
            total_followers: 0,
            avg_engagement_rate: 0
          });
        
        if (creatorError) throw creatorError;
      } else if (role === 'brand') {
        const { error: brandError } = await supabaseAdmin
          .from('brands')
          .insert({
            user_id: userId,
            company_name: userData.companyName || 'Untitled brand',
            industry: null,
            ideal_creator_profile: {}
          });
        
        if (brandError) throw brandError;
      }

      return this.sanitizeUser(user);
    } catch (error) {
      // Clean up if user creation fails
      await supabaseAdmin.from('users').delete().eq('id', userId);
      throw error;
    }
  }

  async authenticateUser(email, password) {
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('id, email, password_hash, role, created_at')
      .eq('email', email.toLowerCase())
      .single();

    if (error || !user) {
      const err = new Error('Invalid credentials');
      err.status = 401;
      err.code = 'INVALID_CREDENTIALS';
      throw err;
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      const err = new Error('Invalid credentials');
      err.status = 401;
      err.code = 'INVALID_CREDENTIALS';
      throw err;
    }

    return this.sanitizeUser(user);
  }

  generateTokens(user) {
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role
    };

    const accessToken = jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn
    });

    const refreshToken = jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.refreshExpiresIn
    });

    return { accessToken, refreshToken };
  }

  async getUserProfile(userId) {
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('id, email, role, created_at')
      .eq('id', userId)
      .single();

    if (error || !user) {
      const err = new Error('User not found');
      err.status = 404;
      err.code = 'USER_NOT_FOUND';
      throw err;
    }

    // Get role-specific profile data
    let profileData = {};
    
    if (user.role === 'creator') {
      const { data: creator } = await supabaseAdmin
        .from('creators')
        .select('display_name, bio, youtube_channel_id, tiktok_username, total_followers, avg_engagement_rate')
        .eq('user_id', userId)
        .single();
      
      profileData = creator || {};
    } else if (user.role === 'brand') {
      const { data: brand } = await supabaseAdmin
        .from('brands')
        .select('company_name, industry, ideal_creator_profile')
        .eq('user_id', userId)
        .single();
      
      profileData = brand || {};
    }

    return {
      ...this.sanitizeUser(user),
      profile: profileData
    };
  }

  async updateUserProfile(userId, updateData) {
    const user = await this.getUserProfile(userId);
    
    // Update role-specific profile
    if (user.role === 'creator') {
      const creatorUpdates = {};
      
      if (updateData.bio !== undefined) creatorUpdates.bio = updateData.bio;
      if (updateData.youtubeId !== undefined) creatorUpdates.youtube_channel_id = updateData.youtubeId;
      if (updateData.tiktokId !== undefined) creatorUpdates.tiktok_username = updateData.tiktokId;
      if (updateData.followerCount !== undefined) creatorUpdates.total_followers = updateData.followerCount;
      if (updateData.engagementRate !== undefined) creatorUpdates.avg_engagement_rate = updateData.engagementRate;

      if (Object.keys(creatorUpdates).length > 0) {
        const { error } = await supabaseAdmin
          .from('creators')
          .update(creatorUpdates)
          .eq('user_id', userId);
        
        if (error) throw error;
      }
    } else if (user.role === 'brand') {
      const brandUpdates = {};
      
      if (updateData.companyName !== undefined) brandUpdates.company_name = updateData.companyName;
      if (updateData.industry !== undefined) brandUpdates.industry = updateData.industry;
      if (updateData.idealProfile !== undefined) brandUpdates.ideal_creator_profile = updateData.idealProfile;

      if (Object.keys(brandUpdates).length > 0) {
        const { error } = await supabaseAdmin
          .from('brands')
          .update(brandUpdates)
          .eq('user_id', userId);
        
        if (error) throw error;
      }
    }

    return this.getUserProfile(userId);
  }

  async connectSocialAccount(userId, socialData) {
    const { platform, accountId, accessToken, refreshToken } = socialData;
    
    const updates = {};
    if (platform === 'youtube') {
      updates.youtube_channel_id = accountId;
    } else if (platform === 'tiktok') {
      updates.tiktok_username = accountId;
    }

    const { error } = await supabaseAdmin
      .from('creators')
      .update(updates)
      .eq('user_id', userId);

    if (error) throw error;

    // TODO: Store access/refresh tokens securely for API calls
    // This would typically go in a separate social_accounts table
    
    return this.getUserProfile(userId);
  }

  async getUsersByRole(role, page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    
    let query = supabaseAdmin
      .from('users')
      .select('id, email, role, created_at')
      .eq('role', role)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    const { data: users, error } = await query;
    
    if (error) throw error;

    return users.map(user => this.sanitizeUser(user));
  }

  sanitizeUser(user) {
    const sanitized = { ...user };
    delete sanitized.password_hash;
    return sanitized;
  }
}

module.exports = new UserService();