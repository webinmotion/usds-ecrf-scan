const crypto = require('crypto');

/**
 * Calculates word count, sentence count, and Regulatory Density Score (WSR)
 * from a text string.
 * @param {string} text - The content of the regulation (e.g., name + description).
 * @returns {object} Metrics including wordCount and WSR.
 */
function analyzeRegulationText(text) {
  if (!text) return { wordCount: 0, sentenceCount: 0, WSR: 0 };
  
  // 1a. Word Count: Matches any sequence of non-whitespace characters
  const wordCount = text.trim().split(/\s+/).length;
  
  // Basic Sentence Count: Matches common sentence terminators (., !, ?) followed by whitespace
  const sentenceCount = (text.match(/[.!?]\s/g) || []).length;
  
  // Custom Metric: Word-to-Sentence Ratio (WSR)
  const WSR = wordCount / (sentenceCount || 1); // Avoid division by zero
  
  return { 
    wordCount, 
    sentenceCount, 
    WSR: WSR.toFixed(2) // Format to 2 decimal places
  };
}

/**
 * Calculates a unique cryptographic hash for data integrity verification.
 * @param {object|string} data - The data structure (e.g., an agency object).
 * @returns {string} SHA-256 checksum in hexadecimal format.
 */
function calculateChecksum(data) {
  // c. Checksum: Hash the entire object for a stable fingerprint
  const content = typeof data === 'object' ? JSON.stringify(data) : data;
  return crypto.createHash('sha256').update(content).digest('hex');
}

/**
 * Analyzes historical changes in agency regulations over time
 * @param {object} agency - The agency object
 * @param {array} historicalData - Array of historical version data
 * @returns {object} Historical analysis metrics
 */
function analyzeHistoricalChanges(agency, historicalData) {
  if (!historicalData || historicalData.length === 0) {
    return {
      totalVersions: 0,
      changeFrequency: 'unknown',
      lastUpdated: null,
      averageChangesPerYear: 0,
      changeTrend: 'stable',
      mostActivePeriod: null
    };
  }

  const totalVersions = historicalData.reduce((sum, item) => sum + item.changeCount, 0);
  const totalTitles = historicalData.length;
  
  // Calculate change frequency based on total versions
  let changeFrequency = 'low';
  if (totalVersions > 100) changeFrequency = 'high';
  else if (totalVersions > 50) changeFrequency = 'medium';
  
  // Calculate average changes per year (assuming 5-year period for estimation)
  const averageChangesPerYear = Math.round(totalVersions / 5);
  
  // Determine change trend (simplified logic)
  let changeTrend = 'stable';
  if (averageChangesPerYear > 20) changeTrend = 'increasing';
  else if (averageChangesPerYear < 5) changeTrend = 'decreasing';
  
  return {
    totalVersions,
    changeFrequency,
    lastUpdated: new Date().toISOString(), // Would be calculated from actual version dates
    averageChangesPerYear,
    changeTrend,
    mostActivePeriod: totalVersions > 0 ? 'recent' : null,
    titlesAnalyzed: totalTitles
  };
}

/**
 * Calculates regulatory complexity score for an agency
 * @param {object} agency - The agency object
 * @returns {object} Complexity metrics
 */
function calculateRegulatoryComplexity(agency) {
  const cfrCount = agency.cfr_references ? agency.cfr_references.length : 0;
  const childrenCount = agency.children ? agency.children.length : 0;
  const textLength = `${agency.name} ${agency.display_name || ''}`.length;
  
  // Complexity score based on multiple factors
  const complexityScore = Math.min(100, 
    (cfrCount * 10) + 
    (childrenCount * 5) + 
    (textLength / 10)
  );
  
  let complexityLevel = 'low';
  if (complexityScore > 70) complexityLevel = 'high';
  else if (complexityScore > 40) complexityLevel = 'medium';
  
  return {
    score: Math.round(complexityScore),
    level: complexityLevel,
    factors: {
      cfrReferences: cfrCount,
      subAgencies: childrenCount,
      textLength: textLength
    }
  };
}

/**
 * Additional meaningful metric: Regulatory Impact Score (RIS)
 * Combines multiple factors to assess regulatory impact
 * @param {object} agency - The agency object
 * @param {object} textMetrics - Text analysis metrics
 * @returns {object} Impact score metrics
 */
function calculateRegulatoryImpactScore(agency, textMetrics) {
  const cfrCount = agency.cfr_references ? agency.cfr_references.length : 0;
  const childrenCount = agency.children ? agency.children.length : 0;
  const wordCount = textMetrics.wordCount;
  
  // Impact score calculation
  const impactScore = Math.min(100,
    (cfrCount * 15) +           // CFR references weight heavily
    (childrenCount * 8) +       // Sub-agencies indicate scope
    (wordCount / 20) +          // Text length indicates detail
    (agency.short_name ? 5 : 0) // Official abbreviation indicates importance
  );
  
  let impactLevel = 'low';
  if (impactScore > 75) impactLevel = 'high';
  else if (impactScore > 50) impactLevel = 'medium';
  
  return {
    score: Math.round(impactScore),
    level: impactLevel,
    breakdown: {
      cfrWeight: cfrCount * 15,
      subAgencyWeight: childrenCount * 8,
      textWeight: wordCount / 20,
      officialWeight: agency.short_name ? 5 : 0
    }
  };
}

module.exports = {
  analyzeRegulationText,
  calculateChecksum,
  analyzeHistoricalChanges,
  calculateRegulatoryComplexity,
  calculateRegulatoryImpactScore
};