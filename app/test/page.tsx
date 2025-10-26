'use client';

import { useState } from 'react';
import ChatTerminal from '../components/ChatTerminal';
import SimplifiedInventoryPanel from '../components/SimplifiedInventoryPanel';
import SimplifiedStatsPanel from '../components/SimplifiedStatsPanel';
import DomainsExperiencesPanel from '../components/DomainsExperiencesPanel';

export default function Test() {
  // Game state management
  const [gameState, setGameState] = useState<any>(null);
  const [activePanel, setActivePanel] = useState<'inventory' | 'stats' | 'domains' | null>(null);
  const [isConnected, setIsConnected] = useState(true);
  const [currentMap, setCurrentMap] = useState<any>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);

  const handleGameStateChange = (newGameState: any) => {
    setGameState(newGameState);
  };

  const handleConnectionChange = (connected: boolean) => {
    setIsConnected(connected);
  };

  const handleMapUpdate = (mapData: any) => {
    setCurrentMap(mapData);
  };

  const handleLogout = () => {
    // Reset to login state if needed
    console.log('Logout requested');
    setSessionId(null);
  };

  const handleSessionChange = (newSessionId: string | null) => {
    console.log('🔄 Session changed:', newSessionId);
    setSessionId(newSessionId);
  };

  return (
    <div className="game-session" style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Game Header */}
      <div className="game-header">
        {/* Game Title Section */}
        <div className="game-title">
          <h1>Daggerheart MUD - Test Mode</h1>
          <div className="game-status">
            <span className="guest-badge">Test Mode</span>
            <span className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>

        {/* Test Info Header */}
        <div className="guest-info-header">
          <h2>AI Studio Test Interface</h2>
          <p>Testing conversation sessions with @google/genai package. Upload seed data and interact with the AI.</p>
        </div>
        
        {/* Game Controls */}
        <div className="game-controls">
          <button 
            className="panel-button active"
          >
            Terminal
          </button>
          <button 
            onClick={() => setActivePanel(activePanel === 'inventory' ? null : 'inventory')}
            className={`panel-button ${activePanel === 'inventory' ? 'active' : ''}`}
          >
            Inventory
          </button>
          <button 
            onClick={() => setActivePanel(activePanel === 'stats' ? null : 'stats')}
            className={`panel-button ${activePanel === 'stats' ? 'active' : ''}`}
          >
            Stats
          </button>
          <button 
            onClick={() => setActivePanel(activePanel === 'domains' ? null : 'domains')}
            className={`panel-button ${activePanel === 'domains' ? 'active' : ''}`}
          >
            Domains
          </button>
          <button 
            onClick={handleLogout}
            className="logout-button"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="game-content" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div className="game-main-layout" style={{ display: 'flex', height: '100%', minHeight: '600px' }}>
          {/* Left Section - 75% width */}
          <div className="game-left-section" style={{ width: '75%', minWidth: '600px', display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div className="game-panels" style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
              {/* Chat Terminal - Always visible */}
              <div className="terminal-panel visible" style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column' }}>
                <ChatTerminal 
                  onGameStateChange={handleGameStateChange}
                  isGuest={true}
                  onLogout={handleLogout}
                  onConnectionChange={handleConnectionChange}
                  onMapUpdate={handleMapUpdate}
                  onSessionChange={handleSessionChange}
                />
              </div>
            </div>
          </div>

          {/* Right Sidebar - 25% width */}
          <div className="game-sidebar" style={{ width: '25%', minWidth: '300px', display: 'flex', flexDirection: 'column', height: '100%' }}>
            {activePanel === 'inventory' && (
              <div className="inventory-panel">
                <SimplifiedInventoryPanel 
                  sessionId={sessionId || undefined}
                  inventory={gameState?.inventory || []}
                  equipped={{
                    primary_weapon: gameState?.character?.primary_weapon,
                    secondary_weapon: gameState?.character?.secondary_weapon,
                    armor: gameState?.character?.armor
                  }}
                />
              </div>
            )}

            {activePanel === 'stats' && (
              <div className="stats-panel">
                <SimplifiedStatsPanel 
                  sessionId={sessionId || undefined}
                  character={gameState?.character}
                  campaign={gameState?.campaign}
                  combat={gameState?.combat}
                />
              </div>
            )}

            {activePanel === 'domains' && (
              <div className="domains-panel">
                <DomainsExperiencesPanel 
                  sessionId={sessionId || undefined}
                  domains={gameState?.character?.domains}
                  experiences={gameState?.character?.experiences}
                />
              </div>
            )}

            {/* Default sidebar content when no panel is active */}
            {!activePanel && (
              <div className="sidebar-default">
                <h3>Test Interface</h3>
                <p>Click Inventory, Stats, or Domains to view panels.</p>
                <p>Use the chat terminal to interact with the AI.</p>
                <div className="mt-4 text-xs text-gray-400">
                  <p>🤖 Using @google/genai package</p>
                  <p>💬 Session state maintained</p>
                  <p>📝 System instructions loaded</p>
                </div>
              </div>
            )}

            {/* Image Display Section - Always visible in sidebar */}
            <div className="image-section" style={{ marginTop: '1rem', padding: '1rem', background: '#2a2a2a', borderRadius: '8px', border: '1px solid #444', flex: '1', display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ color: '#fff', fontSize: '1rem', margin: '0 0 0.75rem 0', fontWeight: '600' }}>Generated Images</h3>
              <div className="image-display-area" id="image-display-area" style={{ flex: '1', overflowY: 'auto', border: '2px dashed #555', borderRadius: '6px', background: '#1a1a1a', position: 'relative', minHeight: '200px' }}>
                <div className="image-placeholder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '200px', color: '#666' }}>
                  <div className="placeholder-content" style={{ textAlign: 'center' }}>
                    <div className="placeholder-icon" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎨</div>
                    <div className="placeholder-text" style={{ fontSize: '0.875rem', color: '#888' }}>Images will appear here when generated by the AI</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
