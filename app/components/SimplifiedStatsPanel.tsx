'use client';

import { useState, useEffect } from 'react';

interface SimplifiedStatsPanelProps {
  sessionId?: string;
  character?: any;
  campaign?: any;
  combat?: any;
}

export default function SimplifiedStatsPanel({
  sessionId,
  character,
  campaign,
  combat
}: SimplifiedStatsPanelProps) {
  const [dbCharacter, setDbCharacter] = useState<any>(null);
  const [dbCampaign, setDbCampaign] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch character stats from database
  useEffect(() => {
    if (!sessionId) return;

    const fetchStatsData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        console.log('🔍 Fetching stats for session:', sessionId);
        const response = await fetch(`/api/test-ai-studio/stats/${sessionId}`);
        const data = await response.json();
        
        if (data.success) {
          console.log('✅ Stats data fetched:', data);
          setDbCharacter(data.character);
          setDbCampaign(data.campaign);
        } else {
          console.log('❌ Failed to fetch stats:', data.message);
          setError(data.message || 'Failed to fetch character stats');
        }
      } catch (err) {
        console.error('❌ Error fetching stats:', err);
        setError('Error connecting to server');
      } finally {
        setLoading(false);
      }
    };

    fetchStatsData();
  }, [sessionId]);

  // Use database data if available, otherwise fall back to props or placeholders
  const displayCharacter = dbCharacter || character || {
    name: 'Adventurer',
    level: 1,
    hp: 20,
    maxHp: 20,
    stress: 0,
    maxStress: 6,
    hope: 3,
    class: 'Fighter',
    ancestry: 'Human',
    community: 'Highborne',
    agility: 0,
    strength: 0,
    finesse: 0,
    instinct: 0,
    presence: 0,
    knowledge: 0
  };

  const displayCampaign = dbCampaign || campaign || {
    name: 'The Lost Crown',
    current_chapter: 1,
    total_chapters: 10,
    difficulty: 'Medium'
  };

  return (
    <div className="stats-panel">
      <div className="panel-header">
        <h3>Character Stats</h3>
        {loading && <span className="text-xs text-blue-400">Loading...</span>}
        {error && <span className="text-xs text-red-400">Error: {error}</span>}
      </div>
      
      <div className="panel-content">
        {/* Character Info */}
        <div className="character-section">
          <h4 className="section-title">Character</h4>
          <div className="character-info">
            <div className="stat-row">
              <span className="stat-label">Name:</span>
              <span className="stat-value">{displayCharacter.name}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Level:</span>
              <span className="stat-value">{displayCharacter.level}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Class:</span>
              <span className="stat-value">{displayCharacter.class}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Ancestry:</span>
              <span className="stat-value">{displayCharacter.ancestry}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Community:</span>
              <span className="stat-value">{displayCharacter.community}</span>
            </div>
          </div>
        </div>

        {/* Health & Resources */}
        <div className="health-section">
          <h4 className="section-title">Health & Resources</h4>
          <div className="health-info">
            <div className="stat-row">
              <span className="stat-label">HP:</span>
              <span className="stat-value">{displayCharacter.hp}/{displayCharacter.maxHp}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Stress:</span>
              <span className="stat-value">{displayCharacter.stress}/{displayCharacter.maxStress}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Hope:</span>
              <span className="stat-value">{displayCharacter.hope}</span>
            </div>
          </div>
        </div>

        {/* Traits */}
        <div className="traits-section">
          <h4 className="section-title">Traits</h4>
          <div className="traits-info">
            <div className="stat-row">
              <span className="stat-label">Agility:</span>
              <span className={`stat-value ${displayCharacter.agility >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {displayCharacter.agility >= 0 ? '+' : ''}{displayCharacter.agility}
              </span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Strength:</span>
              <span className={`stat-value ${displayCharacter.strength >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {displayCharacter.strength >= 0 ? '+' : ''}{displayCharacter.strength}
              </span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Finesse:</span>
              <span className={`stat-value ${displayCharacter.finesse >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {displayCharacter.finesse >= 0 ? '+' : ''}{displayCharacter.finesse}
              </span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Instinct:</span>
              <span className={`stat-value ${displayCharacter.instinct >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {displayCharacter.instinct >= 0 ? '+' : ''}{displayCharacter.instinct}
              </span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Presence:</span>
              <span className={`stat-value ${displayCharacter.presence >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {displayCharacter.presence >= 0 ? '+' : ''}{displayCharacter.presence}
              </span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Knowledge:</span>
              <span className={`stat-value ${displayCharacter.knowledge >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {displayCharacter.knowledge >= 0 ? '+' : ''}{displayCharacter.knowledge}
              </span>
            </div>
          </div>
        </div>

        {/* Campaign Info */}
        <div className="campaign-section">
          <h4 className="section-title">Campaign</h4>
          <div className="campaign-info">
            <div className="stat-row">
              <span className="stat-label">Campaign:</span>
              <span className="stat-value">{displayCampaign.name}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Chapter:</span>
              <span className="stat-value">{displayCampaign.current_chapter}/{displayCampaign.total_chapters}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Difficulty:</span>
              <span className="stat-value">{displayCampaign.difficulty}</span>
            </div>
          </div>
        </div>

        {/* Placeholder for future functionality */}
        <div className="stats-actions">
          <p className="text-xs text-gray-400 mt-4">
            💡 Character progression will be managed through AI interactions
          </p>
        </div>
      </div>
    </div>
  );
}
