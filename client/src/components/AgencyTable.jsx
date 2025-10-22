import { h } from 'preact';

export default function AgencyTable({ data, onAgencyClick, selectedAgency }) {
  const getComplexityColor = (level) => {
    switch (level) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  const getImpactColor = (level) => {
    switch (level) {
      case 'high': return '#8b5cf6';
      case 'medium': return '#06b6d4';
      case 'low': return '#84cc16';
      default: return '#6b7280';
    }
  };

  const getComplexityBadgeStyle = (level) => ({
    backgroundColor: getComplexityColor(level),
    color: 'white',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '0.75rem',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  });

  const getImpactBadgeStyle = (level) => ({
    backgroundColor: getImpactColor(level),
    color: 'white',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '0.75rem',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  });

  return (
    <div style={styles.container}>
      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.headerRow}>
              <th style={styles.headerCell}>Agency Information</th>
              <th style={styles.headerCell}>Metrics</th>
              <th style={styles.headerCell}>Complexity</th>
              <th style={styles.headerCell}>Impact</th>
              <th style={styles.headerCell}>References</th>
              <th style={styles.headerCell}>Checksum</th>
            </tr>
          </thead>
          <tbody>
            {data.map(agency => (
              <tr 
                key={agency.id} 
                style={{
                  ...styles.dataRow,
                  backgroundColor: selectedAgency?.id === agency.id ? '#e0e7ff' : 'transparent',
                  borderLeft: selectedAgency?.id === agency.id ? '4px solid #667eea' : '4px solid transparent'
                }}
                onClick={() => onAgencyClick && onAgencyClick(agency)}
              >
                {/* Agency Information */}
                <td style={styles.dataCell}>
                  <div style={styles.agencyInfo}>
                    <div style={styles.agencyName}>{agency.name}</div>
                    <div style={styles.agencyDisplayName}>{agency.displayName}</div>
                    <div style={styles.agencyShortName}>
                      {agency.shortName && (
                        <span style={styles.shortNameBadge}>{agency.shortName}</span>
                      )}
                    </div>
                  </div>
                </td>

                {/* Metrics */}
                <td style={styles.dataCell}>
                  <div style={styles.metricsContainer}>
                    <div style={styles.metricItem}>
                      <span style={styles.metricLabel}>Words:</span>
                      <span style={styles.metricValue}>{agency.wordCount?.toLocaleString() || 0}</span>
                    </div>
                    <div style={styles.metricItem}>
                      <span style={styles.metricLabel}>Density:</span>
                      <span style={styles.metricValue}>{agency.regulatoryDensityScore}</span>
                    </div>
                  </div>
                </td>

                {/* Complexity */}
                <td style={styles.dataCell}>
                  <div style={styles.scoreContainer}>
                    <div style={styles.scoreValue}>{agency.regulatoryComplexity.score}</div>
                    <div style={getComplexityBadgeStyle(agency.regulatoryComplexity.level)}>
                      {agency.regulatoryComplexity.level}
                    </div>
                  </div>
                </td>

                {/* Impact */}
                <td style={styles.dataCell}>
                  <div style={styles.scoreContainer}>
                    <div style={styles.scoreValue}>{agency.regulatoryImpactScore.score}</div>
                    <div style={getImpactBadgeStyle(agency.regulatoryImpactScore.level)}>
                      {agency.regulatoryImpactScore.level}
                    </div>
                  </div>
                </td>

                {/* References */}
                <td style={styles.dataCell}>
                  <div style={styles.referencesContainer}>
                    <div style={styles.referenceItem}>
                      <span style={styles.referenceIcon}>📚</span>
                      <span style={styles.referenceValue}>{agency.cfrReferencesCount}</span>
                      <span style={styles.referenceLabel}>CFR</span>
                    </div>
                    <div style={styles.referenceItem}>
                      <span style={styles.referenceIcon}>🏢</span>
                      <span style={styles.referenceValue}>{agency.subAgenciesCount}</span>
                      <span style={styles.referenceLabel}>Sub</span>
                    </div>
                  </div>
                </td>

                {/* Checksum */}
                <td style={styles.dataCell}>
                  <div style={styles.checksumContainer}>
                    <div style={styles.checksumValue}>
                      {agency.checksum 
                        ? `${agency.checksum.substring(0, 8)}...` 
                        : 'N/A'
                      }
                    </div>
                    <div style={styles.checksumLabel}>SHA-256</div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Legend and Instructions */}
      <div style={styles.footer}>
        <div style={styles.legendSection}>
          <h4 style={styles.legendTitle}>📊 Complexity Levels</h4>
          <div style={styles.legendItems}>
            <div style={styles.legendItem}>
              <div style={{...styles.legendDot, backgroundColor: '#10b981'}}></div>
              <span>Low (0-40)</span>
            </div>
            <div style={styles.legendItem}>
              <div style={{...styles.legendDot, backgroundColor: '#f59e0b'}}></div>
              <span>Medium (41-70)</span>
            </div>
            <div style={styles.legendItem}>
              <div style={{...styles.legendDot, backgroundColor: '#ef4444'}}></div>
              <span>High (71-100)</span>
            </div>
          </div>
        </div>

        <div style={styles.legendSection}>
          <h4 style={styles.legendTitle}>⚡ Impact Levels</h4>
          <div style={styles.legendItems}>
            <div style={styles.legendItem}>
              <div style={{...styles.legendDot, backgroundColor: '#84cc16'}}></div>
              <span>Low (0-50)</span>
            </div>
            <div style={styles.legendItem}>
              <div style={{...styles.legendDot, backgroundColor: '#06b6d4'}}></div>
              <span>Medium (51-75)</span>
            </div>
            <div style={styles.legendItem}>
              <div style={{...styles.legendDot, backgroundColor: '#8b5cf6'}}></div>
              <span>High (76-100)</span>
            </div>
          </div>
        </div>

        <div style={styles.instructionSection}>
          <div style={styles.instructionIcon}>👆</div>
          <div style={styles.instructionText}>
            <strong>Click any row</strong> to view detailed historical analysis for that agency
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: 'white',
    borderRadius: '1rem',
    overflow: 'hidden',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },
  
  tableWrapper: {
    overflowX: 'auto',
  },
  
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.9rem',
  },
  
  headerRow: {
    backgroundColor: '#f8fafc',
    borderBottom: '2px solid #e2e8f0',
  },
  
  headerCell: {
    padding: '1rem 1.5rem',
    textAlign: 'left',
    fontWeight: '600',
    color: '#374151',
    fontSize: '0.85rem',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    borderBottom: '2px solid #e2e8f0',
  },
  
  dataRow: {
    borderBottom: '1px solid #f1f5f9',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  
  dataCell: {
    padding: '1rem 1.5rem',
    verticalAlign: 'top',
    borderBottom: '1px solid #f1f5f9',
  },
  
  // Agency Information Styles
  agencyInfo: {
    minWidth: '200px',
  },
  
  agencyName: {
    fontWeight: '600',
    color: '#1f2937',
    fontSize: '0.95rem',
    marginBottom: '0.25rem',
    lineHeight: '1.3',
  },
  
  agencyDisplayName: {
    fontSize: '0.8rem',
    color: '#6b7280',
    marginBottom: '0.5rem',
    lineHeight: '1.3',
  },
  
  agencyShortName: {
    marginTop: '0.5rem',
  },
  
  shortNameBadge: {
    backgroundColor: '#e0e7ff',
    color: '#3730a3',
    padding: '2px 6px',
    borderRadius: '4px',
    fontSize: '0.7rem',
    fontWeight: '500',
  },
  
  // Metrics Styles
  metricsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  
  metricItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  metricLabel: {
    fontSize: '0.75rem',
    color: '#6b7280',
    fontWeight: '500',
  },
  
  metricValue: {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: '#1f2937',
  },
  
  // Score Styles
  scoreContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem',
  },
  
  scoreValue: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#1f2937',
  },
  
  // References Styles
  referencesContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  
  referenceItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  
  referenceIcon: {
    fontSize: '0.8rem',
  },
  
  referenceValue: {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: '#1f2937',
    minWidth: '20px',
  },
  
  referenceLabel: {
    fontSize: '0.7rem',
    color: '#6b7280',
    fontWeight: '500',
  },
  
  // Checksum Styles
  checksumContainer: {
    textAlign: 'center',
  },
  
  checksumValue: {
    fontFamily: 'Monaco, Consolas, "Courier New", monospace',
    fontSize: '0.75rem',
    color: '#1f2937',
    fontWeight: '500',
    marginBottom: '0.25rem',
  },
  
  checksumLabel: {
    fontSize: '0.65rem',
    color: '#6b7280',
    fontWeight: '500',
  },
  
  // Footer Styles
  footer: {
    backgroundColor: '#f8fafc',
    padding: '1.5rem',
    borderTop: '1px solid #e2e8f0',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  
  legendSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  
  legendTitle: {
    fontSize: '0.8rem',
    fontWeight: '600',
    color: '#374151',
    margin: 0,
  },
  
  legendItems: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.75rem',
    color: '#6b7280',
  },
  
  legendDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
  },
  
  instructionSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    backgroundColor: '#e0e7ff',
    padding: '0.75rem 1rem',
    borderRadius: '0.5rem',
    border: '1px solid #c7d2fe',
  },
  
  instructionIcon: {
    fontSize: '1.2rem',
  },
  
  instructionText: {
    fontSize: '0.8rem',
    color: '#3730a3',
    fontWeight: '500',
  },
};