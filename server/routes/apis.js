const express = require("express");
const path = require('path');
const axios = require("axios");
const fs = require('fs/promises');
const crypto = require('crypto');
const { analyzeRegulationText, calculateChecksum, analyzeHistoricalChanges, calculateRegulatoryComplexity, calculateRegulatoryImpactScore } = require('../handlers/analysis');

const router = express.Router();
const DATA_DIR = path.join(__dirname, '../data');
const CACHE_DIR = path.join(__dirname, '../cache');

// Ensure cache directory exists
const ensureCacheDir = async () => {
  try {
    await fs.access(CACHE_DIR);
  } catch {
    await fs.mkdir(CACHE_DIR, { recursive: true });
  }
};

// Initialize cache directory
ensureCacheDir();

/**
 * Cache management utilities
 */
const getCacheKey = (endpoint, params = {}) => {
  const paramString = Object.keys(params).sort().map(key => `${key}=${params[key]}`).join('&');
  return `${endpoint}_${crypto.createHash('md5').update(paramString).digest('hex')}`;
};

const getCachedData = async (cacheKey) => {
  try {
    const cacheFile = path.join(CACHE_DIR, `${cacheKey}.json`);
    const data = await fs.readFile(cacheFile, 'utf-8');
    const parsed = JSON.parse(data);
    
    // Check if cache is still valid (24 hours)
    const cacheAge = Date.now() - parsed.timestamp;
    if (cacheAge < 24 * 60 * 60 * 1000) {
      return parsed.data;
    }
  } catch (error) {
    // Cache miss or invalid
  }
  return null;
};

const setCachedData = async (cacheKey, data) => {
  try {
    const cacheFile = path.join(CACHE_DIR, `${cacheKey}.json`);
    const cacheData = {
      timestamp: Date.now(),
      data: data
    };
    await fs.writeFile(cacheFile, JSON.stringify(cacheData, null, 2));
  } catch (error) {
    console.error('Failed to cache data:', error);
  }
};

/**
 * Fetch agencies data from eCFR API
 */
async function fetchAgencies(req, res, next) {
  try {
    const cacheKey = getCacheKey('agencies');
    let data = await getCachedData(cacheKey);
    
    if (!data) {
      console.log('Fetching agencies from eCFR API...');
      const response = await axios.get('https://www.ecfr.gov/api/admin/v1/agencies.json', {
        timeout: 30000,
        headers: {
          'User-Agent': 'eCFR-Analysis-Tool/1.0'
        }
      });
      data = response.data;
      await setCachedData(cacheKey, data);
    } else {
      console.log('Using cached agencies data');
    }
    
    res.json(data);
  } catch (error) {
    console.error('Error fetching agencies:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch agencies data',
      message: error.message 
    });
  }
}

/**
 * Fetch CFR titles data from eCFR API
 */
async function fetchTitles(req, res, next) {
  try {
    const cacheKey = getCacheKey('titles');
    let data = await getCachedData(cacheKey);
    
    if (!data) {
      console.log('Fetching titles from eCFR API...');
      const response = await axios.get('https://www.ecfr.gov/api/versioner/v1/titles.json', {
        timeout: 30000,
        headers: {
          'User-Agent': 'eCFR-Analysis-Tool/1.0'
        }
      });
      data = response.data;
      await setCachedData(cacheKey, data);
    } else {
      console.log('Using cached titles data');
    }
    
    res.json(data);
  } catch (error) {
    console.error('Error fetching titles:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch titles data',
      message: error.message 
    });
  }
}

/**
 * Fetch structure data for a specific title and date
 */
async function fetchStructure(req, res, next) {
  try {
    const { title, date } = req.params;
    const cacheKey = getCacheKey('structure', { title, date });
    let data = await getCachedData(cacheKey);
    
    if (!data) {
      console.log(`Fetching structure for title ${title} on ${date}...`);
      const response = await axios.get(`https://www.ecfr.gov/api/versioner/v1/structure/${date}/title-${title}.json`, {
        timeout: 30000,
        headers: {
          'User-Agent': 'eCFR-Analysis-Tool/1.0'
        }
      });
      data = response.data;
      await setCachedData(cacheKey, data);
    } else {
      console.log(`Using cached structure data for title ${title} on ${date}`);
    }
    
    res.json(data);
  } catch (error) {
    console.error(`Error fetching structure for title ${req.params.title}:`, error.message);
    res.status(500).json({ 
      error: 'Failed to fetch structure data',
      message: error.message 
    });
  }
}

/**
 * Fetch versions data for a specific title
 */
async function fetchVersions(req, res, next) {
  try {
    const { title } = req.params;
    const cacheKey = getCacheKey('versions', { title });
    let data = await getCachedData(cacheKey);
    
    if (!data) {
      console.log(`Fetching versions for title ${title}...`);
      const response = await axios.get(`https://www.ecfr.gov/api/versioner/v1/versions/title-${title}.json`, {
        timeout: 30000,
        headers: {
          'User-Agent': 'eCFR-Analysis-Tool/1.0'
        }
      });
      data = response.data;
      await setCachedData(cacheKey, data);
    } else {
      console.log(`Using cached versions data for title ${title}`);
    }
    
    res.json(data);
  } catch (error) {
    console.error(`Error fetching versions for title ${req.params.title}:`, error.message);
    res.status(500).json({ 
      error: 'Failed to fetch versions data',
      message: error.message 
    });
  }
}

/**
 * Comprehensive analysis endpoint for agencies
 */
async function performComprehensiveAnalysis(req, res, next) {
  try {
    // Get agencies data
    const agenciesCacheKey = getCacheKey('agencies');
    let agenciesData = await getCachedData(agenciesCacheKey);
    
    if (!agenciesData) {
      const response = await axios.get('https://www.ecfr.gov/api/admin/v1/agencies.json', {
        timeout: 30000,
        headers: { 'User-Agent': 'eCFR-Analysis-Tool/1.0' }
      });
      agenciesData = response.data;
      await setCachedData(agenciesCacheKey, agenciesData);
    }

    // Get titles data
    const titlesCacheKey = getCacheKey('titles');
    let titlesData = await getCachedData(titlesCacheKey);
    
    if (!titlesData) {
      const response = await axios.get('https://www.ecfr.gov/api/versioner/v1/titles.json', {
        timeout: 30000,
        headers: { 'User-Agent': 'eCFR-Analysis-Tool/1.0' }
      });
      titlesData = response.data;
      await setCachedData(titlesCacheKey, titlesData);
    }

    // Perform comprehensive analysis
    const analysisResults = {
      agencies: agenciesData.agencies.map(agency => {
        const textToAnalyze = `${agency.name} ${agency.display_name || ''}`;
        const metrics = analyzeRegulationText(textToAnalyze);
        
        // Count CFR references
        const cfrCount = agency.cfr_references ? agency.cfr_references.length : 0;
        const childrenCount = agency.children ? agency.children.length : 0;
        
        return {
          id: agency.slug,
          name: agency.name,
          shortName: agency.short_name,
          displayName: agency.display_name,
          // a. Word Count
          wordCount: metrics.wordCount,
          // b. Historical change analysis (placeholder - would need version data)
          historicalChanges: {
            totalVersions: 0, // Would be calculated from versions API
            lastUpdated: null,
            changeFrequency: 'unknown'
          },
          // c. Checksum
          checksum: calculateChecksum(agency),
          // Additional meaningful metrics
          regulatoryComplexity: calculateRegulatoryComplexity(agency),
          regulatoryImpactScore: calculateRegulatoryImpactScore(agency, metrics),
          cfrReferencesCount: cfrCount,
          subAgenciesCount: childrenCount,
          regulatoryDensityScore: metrics.WSR,
          averageWordsPerRegulation: cfrCount > 0 ? Math.round(metrics.wordCount / cfrCount) : 0
        };
      }),
      summary: {
        totalAgencies: agenciesData.agencies.length,
        totalCFRReferences: agenciesData.agencies.reduce((sum, agency) => 
          sum + (agency.cfr_references ? agency.cfr_references.length : 0), 0),
        averageWordsPerAgency: Math.round(
          agenciesData.agencies.reduce((sum, agency) => {
            const textToAnalyze = `${agency.name} ${agency.display_name || ''}`;
            return sum + analyzeRegulationText(textToAnalyze).wordCount;
          }, 0) / agenciesData.agencies.length
        ),
        analysisTimestamp: new Date().toISOString()
      }
    };
    
    res.json(analysisResults);
  } catch (error) {
    console.error('Comprehensive analysis error:', error.message);
    res.status(500).json({ 
      error: 'Failed to perform comprehensive analysis',
      message: error.message 
    });
  }
}

/**
 * Historical analysis for a specific agency
 */
async function performHistoricalAnalysis(req, res, next) {
  try {
    const { agencySlug } = req.params;
    
    // Get agency data
    const agenciesCacheKey = getCacheKey('agencies');
    let agenciesData = await getCachedData(agenciesCacheKey);
    
    if (!agenciesData) {
      const response = await axios.get('https://www.ecfr.gov/api/admin/v1/agencies.json', {
        timeout: 30000,
        headers: { 'User-Agent': 'eCFR-Analysis-Tool/1.0' }
      });
      agenciesData = response.data;
      await setCachedData(agenciesCacheKey, agenciesData);
    }

    const agency = agenciesData.agencies.find(a => a.slug === agencySlug);
    if (!agency) {
      return res.status(404).json({ error: 'Agency not found' });
    }

    // Get versions for each CFR title this agency manages
    const historicalData = [];
    
    if (agency.cfr_references) {
      for (const cfrRef of agency.cfr_references) {
        try {
          const versionsCacheKey = getCacheKey('versions', { title: cfrRef.title });
          let versionsData = await getCachedData(versionsCacheKey);
          
          if (!versionsData) {
            const response = await axios.get(`https://www.ecfr.gov/api/versioner/v1/versions/title-${cfrRef.title}.json`, {
              timeout: 30000,
              headers: { 'User-Agent': 'eCFR-Analysis-Tool/1.0' }
            });
            versionsData = response.data;
            await setCachedData(versionsCacheKey, versionsData);
          }
          
          historicalData.push({
            title: cfrRef.title,
            chapter: cfrRef.chapter,
            versions: versionsData,
            changeCount: versionsData.length
          });
        } catch (error) {
          console.error(`Error fetching versions for title ${cfrRef.title}:`, error.message);
        }
      }
    }

    const analysis = analyzeHistoricalChanges(agency, historicalData);
    
    res.json({
      agency: {
        name: agency.name,
        slug: agency.slug,
        shortName: agency.short_name
      },
      historicalAnalysis: analysis,
      historicalData: historicalData,
      analysisTimestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Historical analysis error:', error.message);
    res.status(500).json({ 
      error: 'Failed to perform historical analysis',
      message: error.message 
    });
  }
}

// API Routes
router.get("/agencies", fetchAgencies);
router.get("/titles", fetchTitles);
router.get("/structure/:date/:title", fetchStructure);
router.get("/versions/:title", fetchVersions);
router.get("/analysis/comprehensive", performComprehensiveAnalysis);
router.get("/analysis/historical/:agencySlug", performHistoricalAnalysis);

module.exports = router;
