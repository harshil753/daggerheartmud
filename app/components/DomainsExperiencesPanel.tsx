'use client';

import { useState, useEffect } from 'react';

interface Experience {
  name: string;
  modifier: number;
}

interface DomainsExperiencesPanelProps {
  sessionId?: string;
  domains?: string[];
  experiences?: Experience[];
}

export default function DomainsExperiencesPanel({ 
  sessionId, 
  domains = [], 
  experiences = [] 
}: DomainsExperiencesPanelProps) {
  const [dbDomains, setDbDomains] = useState<string[]>([]);
  const [dbExperiences, setDbExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const [domainDetails, setDomainDetails] = useState<any>(null);
  const [loadingDomain, setLoadingDomain] = useState(false);

  // Fetch data from database when sessionId changes
  useEffect(() => {
    if (sessionId) {
      fetchCharacterData();
    }
  }, [sessionId]);

  const fetchCharacterData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/test-ai-studio/stats/${sessionId}`);
      const data = await response.json();
      
      if (data.success && data.character) {
        setDbDomains(data.character.domains || []);
        setDbExperiences(data.character.experiences || []);
      } else {
        setError('Failed to fetch character data');
      }
    } catch (err) {
      console.error('Error fetching character data:', err);
      setError('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  const fetchDomainDetails = async (domainName: string) => {
    setLoadingDomain(true);
    try {
      const response = await fetch(`/api/test-ai-studio/domain/${encodeURIComponent(domainName)}`);
      const data = await response.json();
      
      if (data.success && data.domain) {
        setDomainDetails(data.domain);
        setSelectedDomain(domainName);
      } else {
        console.error('Failed to fetch domain details:', data.message);
      }
    } catch (err) {
      console.error('Error fetching domain details:', err);
    } finally {
      setLoadingDomain(false);
    }
  };

  const handleDomainClick = (domainName: string) => {
    if (selectedDomain === domainName) {
      setSelectedDomain(null);
      setDomainDetails(null);
    } else {
      fetchDomainDetails(domainName);
    }
  };

  const displayDomains = () => {
    const domainsToShow = dbDomains.length > 0 ? dbDomains : domains;
    
    if (domainsToShow.length === 0) {
      return (
        <div className="text-gray-400 text-sm">
          No domain cards available
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {domainsToShow.map((domain, index) => (
          <div key={index} className="domain-card">
            <div 
              className="domain-card-header clickable" 
              onClick={() => handleDomainClick(domain)}
            >
              <div className="font-semibold text-blue-400">{domain}</div>
              <div className="text-xs text-gray-400">Domain Card</div>
              <span className="expand-icon">
                {selectedDomain === domain ? '▼' : '▶'}
              </span>
            </div>
            
            {selectedDomain === domain && domainDetails && (
              <div className="domain-details">
                {loadingDomain ? (
                  <div className="text-xs text-yellow-400">Loading domain details...</div>
                ) : (
                  <div className="space-y-2">
                    <div className="domain-description">
                      <strong>Description:</strong> {domainDetails.description}
                    </div>
                    <div className="domain-type">
                      <strong>Type:</strong> {domainDetails.domain_type}
                    </div>
                    <div className="domain-level">
                      <strong>Level Requirement:</strong> {domainDetails.level_requirement}
                    </div>
                    {domainDetails.effects && (
                      <div className="domain-effects">
                        <strong>Effects:</strong>
                        <div className="ml-2 mt-1">
                          {Object.entries(domainDetails.effects).map(([key, value]) => (
                            <div key={key} className="text-sm">
                              <strong>{key}:</strong> {String(value)}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const displayExperiences = () => {
    const experiencesToShow = dbExperiences.length > 0 ? dbExperiences : experiences;
    
    if (experiencesToShow.length === 0) {
      return (
        <div className="text-gray-400 text-sm">
          No experiences available
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {experiencesToShow.map((exp, index) => (
          <div key={index} className="bg-gray-800 p-2 rounded border border-gray-600">
            <div className="flex justify-between items-center">
              <div className="font-semibold text-green-400">{exp.name}</div>
              <div className={`text-sm font-bold ${
                exp.modifier >= 0 ? 'text-green-400' : 'text-red-400'
              }`}>
                {exp.modifier >= 0 ? '+' : ''}{exp.modifier}
              </div>
            </div>
            <div className="text-xs text-gray-400">Experience</div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="domains-experiences-panel">
      <div className="panel-header">
        <h3>Domains & Experiences</h3>
        {loading && <div className="text-xs text-yellow-400">Loading...</div>}
        {error && <div className="text-xs text-red-400">{error}</div>}
      </div>

      <div className="panel-content space-y-4">
        {/* Domains Section */}
        <div>
          <h4 className="text-sm font-semibold text-blue-400 mb-2">Domain Cards</h4>
          {displayDomains()}
        </div>

        {/* Experiences Section */}
        <div>
          <h4 className="text-sm font-semibold text-green-400 mb-2">Experiences</h4>
          {displayExperiences()}
        </div>
      </div>
    </div>
  );
}
