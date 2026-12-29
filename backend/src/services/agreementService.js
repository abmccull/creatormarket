const { v4: uuidv4 } = require('uuid');
const { supabaseAdmin } = require('../config/database');

class AgreementService {
  async createAgreement(matchId, userId, agreementData) {
    // Verify user has access to this match
    const { data: match, error: matchError } = await supabaseAdmin
      .from('matches')
      .select('creator_id, brand_id, status')
      .eq('id', matchId)
      .single();

    if (matchError || !match) {
      const err = new Error('Match not found');
      err.status = 404;
      err.code = 'MATCH_NOT_FOUND';
      throw err;
    }

    if (match.creator_id !== userId && match.brand_id !== userId) {
      const err = new Error('Access denied');
      err.status = 403;
      err.code = 'ACCESS_DENIED';
      throw err;
    }

    if (match.status !== 'accepted') {
      const err = new Error('Cannot create agreement for non-accepted match');
      err.status = 400;
      err.code = 'MATCH_NOT_ACCEPTED';
      throw err;
    }

    // Get negotiation details for agreement
    const { data: negotiation } = await supabaseAdmin
      .from('negotiations')
      .select('suggested_equity_split')
      .eq('match_id', matchId)
      .single();

    const agreementId = uuidv4();

    // Create agreement record
    const { data: agreement, error } = await supabaseAdmin
      .from('agreements')
      .insert({
        id: agreementId,
        match_id: matchId,
        signed_pdf_url: null, // Will be updated after signing
        version: 1,
        terms: {
          equity_split: negotiation?.suggested_equity_split || {
            creator_percentage: 50,
            brand_percentage: 50
          },
          partnership_terms: agreementData.terms || 'Standard equity partnership agreement',
          effective_date: new Date().toISOString(),
          created_by: userId,
          status: 'draft'
        }
      })
      .select()
      .single();

    if (error) throw error;

    return agreement;
  }

  async getAgreement(agreementId, userId) {
    const { data: agreement, error } = await supabaseAdmin
      .from('agreements')
      .select(`
        *,
        matches(
          creator_id,
          brand_id,
          creators(user_id, bio, total_followers),
          brands(user_id, company_name, industry)
        )
      `)
      .eq('id', agreementId)
      .single();

    if (error || !agreement) {
      const err = new Error('Agreement not found');
      err.status = 404;
      err.code = 'AGREEMENT_NOT_FOUND';
      throw err;
    }

    // Verify user has access
    const match = agreement.matches;
    if (match.creator_id !== userId && match.brand_id !== userId) {
      const err = new Error('Access denied');
      err.status = 403;
      err.code = 'ACCESS_DENIED';
      throw err;
    }

    return agreement;
  }

  async getAgreementsByMatch(matchId, userId) {
    // Verify access to match
    const { data: match, error: matchError } = await supabaseAdmin
      .from('matches')
      .select('creator_id, brand_id')
      .eq('id', matchId)
      .single();

    if (matchError || !match) {
      const err = new Error('Match not found');
      err.status = 404;
      err.code = 'MATCH_NOT_FOUND';
      throw err;
    }

    if (match.creator_id !== userId && match.brand_id !== userId) {
      const err = new Error('Access denied');
      err.status = 403;
      err.code = 'ACCESS_DENIED';
      throw err;
    }

    const { data: agreements, error } = await supabaseAdmin
      .from('agreements')
      .select('*')
      .eq('match_id', matchId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return agreements;
  }

  async getUserAgreements(userId, page = 1, limit = 20) {
    const offset = (page - 1) * limit;

    // Get agreements where user is either creator or brand
    const { data: agreements, error } = await supabaseAdmin
      .from('agreements')
      .select(`
        *,
        matches(
          creator_id,
          brand_id,
          creators(user_id, bio, total_followers),
          brands(user_id, company_name, industry)
        )
      `)
      .or(`matches.creator_id.eq.${userId},matches.brand_id.eq.${userId}`)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return agreements;
  }

  async signAgreement(agreementId, userId, signatureData) {
    const agreement = await this.getAgreement(agreementId, userId);

    // Check if agreement is in draft status
    if (agreement.terms?.status !== 'draft') {
      const err = new Error('Agreement is not in draft status');
      err.status = 400;
      err.code = 'AGREEMENT_NOT_DRAFT';
      throw err;
    }

    // In a real implementation, this would:
    // 1. Generate PDF document with agreement terms
    // 2. Send to DocuSign/HelloSign for e-signature
    // 3. Store signed document URL
    // 4. Update agreement status

    // For now, we'll simulate the signing process
    const signedPdfUrl = await this.simulateDocumentSigning(agreement, userId, signatureData);

    // Update agreement with signed document
    const { data: updatedAgreement, error } = await supabaseAdmin
      .from('agreements')
      .update({
        signed_pdf_url: signedPdfUrl,
        terms: {
          ...agreement.terms,
          status: 'signed',
          signed_at: new Date().toISOString(),
          signed_by: userId
        }
      })
      .eq('id', agreementId)
      .select()
      .single();

    if (error) throw error;

    return updatedAgreement;
  }

  async simulateDocumentSigning(agreement, userId, signatureData) {
    // In production, this would integrate with DocuSign/HelloSign
    // For now, return a simulated URL
    const documentId = `doc_${agreement.id}_${Date.now()}`;
    return `https://storage.example.com/agreements/${documentId}.pdf`;
  }

  async generateAgreementPDF(agreementId, userId) {
    const agreement = await this.getAgreement(agreementId, userId);
    
    // In production, this would generate an actual PDF
    // For now, return agreement data for PDF generation
    const pdfData = {
      agreement_id: agreement.id,
      match_id: agreement.match_id,
      parties: {
        creator: agreement.matches.creators,
        brand: agreement.matches.brands
      },
      terms: agreement.terms,
      created_at: agreement.created_at,
      version: agreement.version
    };

    return {
      pdf_data: pdfData,
      download_url: `${process.env.API_BASE_URL || 'http://localhost:3000'}/api/v1/agreements/${agreementId}/download`,
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
    };
  }

  async updateAgreementTerms(agreementId, userId, newTerms) {
    const agreement = await this.getAgreement(agreementId, userId);

    // Only allow updates if agreement is in draft
    if (agreement.terms?.status !== 'draft') {
      const err = new Error('Cannot update signed agreement');
      err.status = 400;
      err.code = 'AGREEMENT_ALREADY_SIGNED';
      throw err;
    }

    const updatedTerms = {
      ...agreement.terms,
      ...newTerms,
      updated_at: new Date().toISOString(),
      updated_by: userId
    };

    const { data: updatedAgreement, error } = await supabaseAdmin
      .from('agreements')
      .update({
        terms: updatedTerms,
        version: agreement.version + 1
      })
      .eq('id', agreementId)
      .select()
      .single();

    if (error) throw error;

    return updatedAgreement;
  }

  async getAgreementTemplate(templateType = 'standard') {
    // Return template based on type
    const templates = {
      standard: {
        title: 'Creator-Brand Equity Partnership Agreement',
        sections: [
          'Partnership Overview',
          'Equity Distribution',
          'Roles and Responsibilities',
          'Performance Metrics',
          'Intellectual Property Rights',
          'Term and Termination',
          'Dispute Resolution'
        ],
        default_terms: {
          partnership_duration: '12 months',
          performance_review_frequency: 'quarterly',
          ip_ownership: 'shared',
          termination_notice: '30 days'
        }
      },
      startup: {
        title: 'Startup Creator Partnership Agreement',
        sections: [
          'Venture Overview',
          'Equity Vesting Schedule',
          'Creator Deliverables',
          'Brand Support Commitments',
          'Success Metrics',
          'Exit Provisions'
        ],
        default_terms: {
          vesting_schedule: '4 years with 1 year cliff',
          creator_minimum_commitment: '20 hours/month',
          performance_bonuses: 'based on growth metrics'
        }
      }
    };

    return templates[templateType] || templates.standard;
  }

  async getAgreementStats(userId) {
    // Get counts by status
    const { data: draft } = await supabaseAdmin
      .from('agreements')
      .select('id', { count: 'exact' })
      .or(`matches.creator_id.eq.${userId},matches.brand_id.eq.${userId}`)
      .eq('terms->>status', 'draft');

    const { data: signed } = await supabaseAdmin
      .from('agreements')
      .select('id', { count: 'exact' })
      .or(`matches.creator_id.eq.${userId},matches.brand_id.eq.${userId}`)
      .eq('terms->>status', 'signed');

    return {
      total: (draft?.length || 0) + (signed?.length || 0),
      draft: draft?.length || 0,
      signed: signed?.length || 0,
      pending_signature: 0 // Would be calculated based on e-signature status
    };
  }
}

module.exports = new AgreementService();