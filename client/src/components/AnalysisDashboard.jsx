import { h } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import AgencyTable from './AgencyTable';

import { 
    Chart as ChartJS, 
    BarElement,
    LineElement,
    DoughnutController,
    ArcElement,
    CategoryScale, 
    LinearScale,   
    Title, 
    Tooltip, 
    Legend, 
    PointElement
} from 'chart.js';

// Register all necessary components
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    DoughnutController,
    ArcElement,
    PointElement,
    Title,
    Tooltip,
    Legend
);

const API_ENDPOINT = 'http://localhost:5000/api';

export default function AnalysisDashboard() {
  const [analysisData, setAnalysisData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedAgency, setSelectedAgency] = useState(null);
  const [historicalData, setHistoricalData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchComprehensiveAnalysis();
  }, []);

  const fetchComprehensiveAnalysis = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_ENDPOINT}/analysis/comprehensive`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setAnalysisData(data);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch analysis data:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistoricalAnalysis = async (agencySlug) => {
    try {
      const response = await fetch(`${API_ENDPOINT}/analysis/historical/${agencySlug}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setHistoricalData(data);
    } catch (err) {
      console.error("Failed to fetch historical data:", err);
    }
  };

  const handleAgencyClick = (agency) => {
    setSelectedAgency(agency);
    fetchHistoricalAnalysis(agency.id);
    setActiveTab('details');
  };

  if (loading) return (
    <div style={styles.loadingContainer}>
      <div style={styles.loadingSpinner}></div>
      <h2 style={styles.loadingText}>Loading Federal Regulations Analysis...</h2>
      <p style={styles.loadingSubtext}>Fetching comprehensive data from eCFR API</p>
    </div>
  );

  if (error) return (
    <div style={styles.errorContainer}>
      <div style={styles.errorIcon}>⚠️</div>
      <h2 style={styles.errorTitle}>Unable to Load Data</h2>
      <p style={styles.errorMessage}>{error}</p>
      <button onClick={fetchComprehensiveAnalysis} style={styles.retryButton}>
        Try Again
      </button>
    </div>
  );

  if (!analysisData || !analysisData.agencies) {
    return <div style={styles.errorContainer}>No analysis data available.</div>;
  }

  const agencies = analysisData.agencies;
  const summary = analysisData.summary;

  // Sort agencies by different metrics for better insights
  const topComplexityAgencies = [...agencies]
    .sort((a, b) => b.regulatoryComplexity.score - a.regulatoryComplexity.score)
    .slice(0, 10);

  const topImpactAgencies = [...agencies]
    .sort((a, b) => b.regulatoryImpactScore.score - a.regulatoryImpactScore.score)
    .slice(0, 10);

  // Chart configurations with modern styling
  const complexityChartConfig = {
    labels: topComplexityAgencies.map(a => a.shortName || a.name.substring(0, 20)),
    datasets: [{
      label: 'Complexity Score',
      data: topComplexityAgencies.map(a => a.regulatoryComplexity.score),
      backgroundColor: topComplexityAgencies.map(a => 
        a.regulatoryComplexity.level === 'high' ? '#ef4444' :
        a.regulatoryComplexity.level === 'medium' ? '#f59e0b' : '#10b981'
      ),
      borderColor: topComplexityAgencies.map(a => 
        a.regulatoryComplexity.level === 'high' ? '#dc2626' :
        a.regulatoryComplexity.level === 'medium' ? '#d97706' : '#059669'
      ),
      borderWidth: 2,
      borderRadius: 8,
      borderSkipped: false,
    }],
  };

  const impactChartConfig = {
    labels: topImpactAgencies.map(a => a.shortName || a.name.substring(0, 20)),
    datasets: [{
      label: 'Impact Score',
      data: topImpactAgencies.map(a => a.regulatoryImpactScore.score),
      backgroundColor: topImpactAgencies.map(a => 
        a.regulatoryImpactScore.level === 'high' ? '#8b5cf6' :
        a.regulatoryImpactScore.level === 'medium' ? '#06b6d4' : '#84cc16'
      ),
      borderColor: topImpactAgencies.map(a => 
        a.regulatoryImpactScore.level === 'high' ? '#7c3aed' :
        a.regulatoryImpactScore.level === 'medium' ? '#0891b2' : '#65a30d'
      ),
      borderWidth: 2,
      borderRadius: 8,
      borderSkipped: false,
    }],
  };

  // Complexity distribution
  const complexityLevels = agencies.reduce((acc, agency) => {
    const level = agency.regulatoryComplexity.level;
    acc[level] = (acc[level] || 0) + 1;
    return acc;
  }, {});

  const complexityDistributionConfig = {
    labels: Object.keys(complexityLevels).map(level => 
      level.charAt(0).toUpperCase() + level.slice(1)
    ),
    datasets: [{
      data: Object.values(complexityLevels),
      backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
      borderColor: ['#059669', '#d97706', '#dc2626'],
      borderWidth: 3,
      hoverOffset: 10,
    }],
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.headerLeft}>
            <h1 style={styles.title}>📊 Federal Regulations Analysis Portal</h1>
            <p style={styles.subtitle}>Comprehensive analysis of eCFR regulatory data across all federal agencies</p>
          </div>
          <div style={styles.headerRight}>
            <div style={styles.lastUpdated}>
              Last Updated: {new Date(summary.analysisTimestamp).toLocaleString()}
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav style={styles.nav}>
        <button 
          style={{...styles.navButton, ...(activeTab === 'overview' ? styles.navButtonActive : {})}}
          onClick={() => setActiveTab('overview')}
        >
          📈 Overview
        </button>
        <button 
          style={{...styles.navButton, ...(activeTab === 'complexity' ? styles.navButtonActive : {})}}
          onClick={() => setActiveTab('complexity')}
        >
          🔍 Complexity Analysis
        </button>
        <button 
          style={{...styles.navButton, ...(activeTab === 'impact' ? styles.navButtonActive : {})}}
          onClick={() => setActiveTab('impact')}
        >
          ⚡ Impact Analysis
        </button>
        <button 
          style={{...styles.navButton, ...(activeTab === 'details' ? styles.navButtonActive : {})}}
          onClick={() => setActiveTab('details')}
        >
          📋 Detailed Data
        </button>
      </nav>

      {/* Main Content */}
      <main style={styles.main}>
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div style={styles.tabContent}>
            {/* Summary Cards */}
            <div style={styles.summaryGrid}>
              <div style={styles.summaryCard}>
                <div style={styles.summaryIcon}>🏛️</div>
                <div style={styles.summaryContent}>
                  <h3 style={styles.summaryNumber}>{summary.totalAgencies}</h3>
                  <p style={styles.summaryLabel}>Total Agencies</p>
                </div>
              </div>
              <div style={styles.summaryCard}>
                <div style={styles.summaryIcon}>📚</div>
                <div style={styles.summaryContent}>
                  <h3 style={styles.summaryNumber}>{summary.totalCFRReferences}</h3>
                  <p style={styles.summaryLabel}>CFR References</p>
                </div>
              </div>
              <div style={styles.summaryCard}>
                <div style={styles.summaryIcon}>📝</div>
                <div style={styles.summaryContent}>
                  <h3 style={styles.summaryNumber}>{summary.averageWordsPerAgency}</h3>
                  <p style={styles.summaryLabel}>Avg Words/Agency</p>
                </div>
              </div>
              <div style={styles.summaryCard}>
                <div style={styles.summaryIcon}>🎯</div>
                <div style={styles.summaryContent}>
                  <h3 style={styles.summaryNumber}>
                    {agencies.filter(a => a.regulatoryComplexity.level === 'high').length}
                  </h3>
                  <p style={styles.summaryLabel}>High Complexity</p>
                </div>
              </div>
            </div>

            {/* Distribution Chart */}
            <div style={styles.chartSection}>
              <h2 style={styles.sectionTitle}>Regulatory Complexity Distribution</h2>
              <p style={styles.sectionDescription}>
                How federal agencies are distributed across complexity levels
              </p>
              <div style={styles.chartContainer}>
                <Doughnut 
                  data={complexityDistributionConfig} 
                  options={{ 
                    responsive: true, 
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: {
                          padding: 20,
                          font: {
                            size: 14,
                            weight: 'bold'
                          }
                        }
                      },
                      tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: 'white',
                        bodyColor: 'white',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1
                      }
                    }
                  }} 
                />
              </div>
            </div>

            {/* Quick Insights */}
            <div style={styles.insightsSection}>
              <h2 style={styles.sectionTitle}>Key Insights</h2>
              <div style={styles.insightsGrid}>
                <div style={styles.insightCard}>
                  <div style={styles.insightIcon}>🏆</div>
                  <h4 style={styles.insightTitle}>Most Complex Agency</h4>
                  <p style={styles.insightText}>
                    {topComplexityAgencies[0]?.name} 
                    <br />
                    <span style={styles.insightScore}>
                      Score: {topComplexityAgencies[0]?.regulatoryComplexity.score}/100
                    </span>
                  </p>
                </div>
                <div style={styles.insightCard}>
                  <div style={styles.insightIcon}>⚡</div>
                  <h4 style={styles.insightTitle}>Highest Impact Agency</h4>
                  <p style={styles.insightText}>
                    {topImpactAgencies[0]?.name}
                    <br />
                    <span style={styles.insightScore}>
                      Score: {topImpactAgencies[0]?.regulatoryImpactScore.score}/100
                    </span>
                  </p>
                </div>
                <div style={styles.insightCard}>
                  <div style={styles.insightIcon}>📊</div>
                  <h4 style={styles.insightTitle}>Complexity Breakdown</h4>
                  <p style={styles.insightText}>
                    {complexityLevels.low || 0} Low • {complexityLevels.medium || 0} Medium • {complexityLevels.high || 0} High
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Complexity Tab */}
        {activeTab === 'complexity' && (
          <div style={styles.tabContent}>
            <div style={styles.chartSection}>
              <h2 style={styles.sectionTitle}>Top 10 Most Complex Agencies</h2>
              <p style={styles.sectionDescription}>
                Agencies ranked by regulatory complexity score (CFR references, sub-agencies, text length)
              </p>
              <div style={styles.chartContainer}>
                <Bar 
                  data={complexityChartConfig} 
                  options={{ 
                    responsive: true, 
                    maintainAspectRatio: false,
                    indexAxis: 'y',
                    scales: { 
                      x: { 
                        beginAtZero: true, 
                        max: 100,
                        grid: {
                          color: 'rgba(0, 0, 0, 0.1)'
                        }
                      },
                      y: {
                        grid: {
                          display: false
                        }
                      }
                    },
                    plugins: {
                      legend: {
                        display: false
                      },
                      tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: 'white',
                        bodyColor: 'white',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1
                      }
                    }
                  }} 
                />
              </div>
            </div>
          </div>
        )}

        {/* Impact Tab */}
        {activeTab === 'impact' && (
          <div style={styles.tabContent}>
            <div style={styles.chartSection}>
              <h2 style={styles.sectionTitle}>Top 10 Highest Impact Agencies</h2>
              <p style={styles.sectionDescription}>
                Agencies ranked by regulatory impact score (CFR authority, sub-agencies, official status)
              </p>
              <div style={styles.chartContainer}>
                <Bar 
                  data={impactChartConfig} 
                  options={{ 
                    responsive: true, 
                    maintainAspectRatio: false,
                    indexAxis: 'y',
                    scales: { 
                      x: { 
                        beginAtZero: true, 
                        max: 100,
                        grid: {
                          color: 'rgba(0, 0, 0, 0.1)'
                        }
                      },
                      y: {
                        grid: {
                          display: false
                        }
                      }
                    },
                    plugins: {
                      legend: {
                        display: false
                      },
                      tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: 'white',
                        bodyColor: 'white',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1
                      }
                    }
                  }} 
                />
              </div>
            </div>
          </div>
        )}

        {/* Details Tab */}
        {activeTab === 'details' && (
          <div style={styles.tabContent}>
            {/* Historical Analysis Section */}
            {selectedAgency && historicalData && (
              <div style={styles.historicalSection}>
                <h2 style={styles.sectionTitle}>📈 Historical Analysis: {selectedAgency.name}</h2>
                <div style={styles.historicalGrid}>
                  <div style={styles.historicalCard}>
                    <div style={styles.historicalIcon}>📊</div>
                    <div style={styles.historicalContent}>
                      <h4 style={styles.historicalLabel}>Total Versions</h4>
                      <p style={styles.historicalValue}>{historicalData.historicalAnalysis.totalVersions}</p>
                    </div>
                  </div>
                  <div style={styles.historicalCard}>
                    <div style={styles.historicalIcon}>🔄</div>
                    <div style={styles.historicalContent}>
                      <h4 style={styles.historicalLabel}>Change Frequency</h4>
                      <p style={styles.historicalValue}>{historicalData.historicalAnalysis.changeFrequency}</p>
                    </div>
                  </div>
                  <div style={styles.historicalCard}>
                    <div style={styles.historicalIcon}>📈</div>
                    <div style={styles.historicalContent}>
                      <h4 style={styles.historicalLabel}>Change Trend</h4>
                      <p style={styles.historicalValue}>{historicalData.historicalAnalysis.changeTrend}</p>
                    </div>
                  </div>
                  <div style={styles.historicalCard}>
                    <div style={styles.historicalIcon}>📚</div>
                    <div style={styles.historicalContent}>
                      <h4 style={styles.historicalLabel}>Titles Analyzed</h4>
                      <p style={styles.historicalValue}>{historicalData.historicalAnalysis.titlesAnalyzed}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Agency Table */}
            <div style={styles.tableSection}>
              <h2 style={styles.sectionTitle}>📋 Complete Agency Analysis</h2>
              <p style={styles.sectionDescription}>
                Click on any agency row to view detailed historical analysis. 
                Comprehensive metrics including complexity scores, impact scores, and regulatory data.
              </p>
              <AgencyTable 
                data={agencies} 
                onAgencyClick={handleAgencyClick}
                selectedAgency={selectedAgency}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// Modern, professional styling
const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  },
  
  // Header styles
  header: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    padding: '2rem 0',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },
  headerContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    fontSize: '2.5rem',
    fontWeight: '700',
    margin: '0 0 0.5rem 0',
    textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
  },
  subtitle: {
    fontSize: '1.1rem',
    opacity: 0.9,
    margin: 0,
    fontWeight: '400',
  },
  headerRight: {
    textAlign: 'right',
  },
  lastUpdated: {
    fontSize: '0.9rem',
    opacity: 0.8,
    fontWeight: '500',
  },

  // Navigation styles
  nav: {
    backgroundColor: 'white',
    borderBottom: '1px solid #e2e8f0',
    padding: '0 2rem',
    display: 'flex',
    gap: '0.5rem',
  },
  navButton: {
    padding: '1rem 1.5rem',
    border: 'none',
    backgroundColor: 'transparent',
    color: '#64748b',
    fontSize: '1rem',
    fontWeight: '500',
    cursor: 'pointer',
    borderRadius: '0.5rem 0.5rem 0 0',
    transition: 'all 0.2s ease',
    borderBottom: '3px solid transparent',
  },
  navButtonActive: {
    color: '#667eea',
    backgroundColor: '#f1f5f9',
    borderBottomColor: '#667eea',
  },

  // Main content styles
  main: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
  },
  tabContent: {
    animation: 'fadeIn 0.3s ease-in-out',
  },

  // Summary grid styles
  summaryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.5rem',
    marginBottom: '3rem',
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: '1rem',
    padding: '1.5rem',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  },
  summaryIcon: {
    fontSize: '2.5rem',
    width: '4rem',
    height: '4rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: '0.75rem',
  },
  summaryContent: {
    flex: 1,
  },
  summaryNumber: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#1e293b',
    margin: '0 0 0.25rem 0',
  },
  summaryLabel: {
    fontSize: '0.9rem',
    color: '#64748b',
    margin: 0,
    fontWeight: '500',
  },

  // Chart section styles
  chartSection: {
    backgroundColor: 'white',
    borderRadius: '1rem',
    padding: '2rem',
    marginBottom: '2rem',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#1e293b',
    margin: '0 0 0.5rem 0',
  },
  sectionDescription: {
    fontSize: '1rem',
    color: '#64748b',
    margin: '0 0 2rem 0',
    lineHeight: '1.5',
  },
  chartContainer: {
    height: '400px',
    position: 'relative',
  },

  // Insights section styles
  insightsSection: {
    backgroundColor: 'white',
    borderRadius: '1rem',
    padding: '2rem',
    marginBottom: '2rem',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },
  insightsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '1.5rem',
  },
  insightCard: {
    backgroundColor: '#f8fafc',
    borderRadius: '0.75rem',
    padding: '1.5rem',
    textAlign: 'center',
    border: '1px solid #e2e8f0',
  },
  insightIcon: {
    fontSize: '2rem',
    marginBottom: '1rem',
  },
  insightTitle: {
    fontSize: '1.1rem',
    fontWeight: '600',
    color: '#1e293b',
    margin: '0 0 0.5rem 0',
  },
  insightText: {
    fontSize: '0.9rem',
    color: '#64748b',
    margin: 0,
    lineHeight: '1.4',
  },
  insightScore: {
    fontWeight: '600',
    color: '#667eea',
  },

  // Historical section styles
  historicalSection: {
    backgroundColor: 'white',
    borderRadius: '1rem',
    padding: '2rem',
    marginBottom: '2rem',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },
  historicalGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
  },
  historicalCard: {
    backgroundColor: '#f8fafc',
    borderRadius: '0.75rem',
    padding: '1.5rem',
    textAlign: 'center',
    border: '1px solid #e2e8f0',
  },
  historicalIcon: {
    fontSize: '1.5rem',
    marginBottom: '0.75rem',
  },
  historicalContent: {
    // Empty for now
  },
  historicalLabel: {
    fontSize: '0.9rem',
    fontWeight: '500',
    color: '#64748b',
    margin: '0 0 0.5rem 0',
  },
  historicalValue: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#1e293b',
    margin: 0,
  },

  // Table section styles
  tableSection: {
    backgroundColor: 'white',
    borderRadius: '1rem',
    padding: '2rem',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },

  // Loading and error styles
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
  },
  loadingSpinner: {
    width: '3rem',
    height: '3rem',
    border: '4px solid #e2e8f0',
    borderTop: '4px solid #667eea',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '1rem',
  },
  loadingText: {
    fontSize: '1.5rem',
    fontWeight: '600',
    color: '#1e293b',
    margin: '0 0 0.5rem 0',
  },
  loadingSubtext: {
    fontSize: '1rem',
    color: '#64748b',
    margin: 0,
  },

  errorContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    padding: '2rem',
  },
  errorIcon: {
    fontSize: '3rem',
    marginBottom: '1rem',
  },
  errorTitle: {
    fontSize: '1.5rem',
    fontWeight: '600',
    color: '#dc2626',
    margin: '0 0 0.5rem 0',
  },
  errorMessage: {
    fontSize: '1rem',
    color: '#64748b',
    margin: '0 0 1.5rem 0',
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '0.5rem',
    padding: '0.75rem 1.5rem',
    fontSize: '1rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
  },
};

// Add CSS animations
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  
  .summary-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px -5px rgba(0, 0, 0, 0.1);
  }
  
  .retry-button:hover {
    background-color: #5a67d8;
  }
`;
document.head.appendChild(styleSheet);