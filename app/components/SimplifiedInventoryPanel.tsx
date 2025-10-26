'use client';

import { useState, useEffect } from 'react';

interface SimplifiedInventoryPanelProps {
  sessionId?: string;
  inventory?: any[];
  equipped?: {
    primary_weapon?: any;
    secondary_weapon?: any;
    armor?: any;
  };
  onEquip?: (itemId: string, slot: string) => void;
  onUnequip?: (slot: string) => void;
  onUse?: (itemId: string) => void;
}

export default function SimplifiedInventoryPanel({
  sessionId,
  inventory = [],
  equipped = {},
  onEquip,
  onUnequip,
  onUse
}: SimplifiedInventoryPanelProps) {
  const [dbInventory, setDbInventory] = useState<any[]>([]);
  const [dbEquipped, setDbEquipped] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  // Fetch inventory data from database
  useEffect(() => {
    if (!sessionId) return;

    const fetchInventoryData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        console.log('🔍 Fetching inventory for session:', sessionId);
        const response = await fetch(`/api/test-ai-studio/inventory/${sessionId}`);
        const data = await response.json();
        
        if (data.success) {
          console.log('✅ Inventory data fetched:', data);
          setDbInventory(data.inventory || []);
          setDbEquipped(data.equipped || {});
        } else {
          console.log('❌ Failed to fetch inventory:', data.message);
          setError(data.message || 'Failed to fetch inventory');
        }
      } catch (err) {
        console.error('❌ Error fetching inventory:', err);
        setError('Error connecting to server');
      } finally {
        setLoading(false);
      }
    };

    fetchInventoryData();
  }, [sessionId]);

  // Use database data if available, otherwise fall back to props or placeholders
  const displayInventory = dbInventory.length > 0 ? dbInventory : 
                          inventory.length > 0 ? inventory : 
                          [
                            { id: '1', name: 'Health Potion', type: 'consumable', quantity: 3 },
                            { id: '2', name: 'Iron Sword', type: 'weapon', quantity: 1 },
                            { id: '3', name: 'Leather Armor', type: 'armor', quantity: 1 },
                            { id: '4', name: 'Gold Coins', type: 'currency', quantity: 150 }
                          ];

  const displayEquipped = Object.keys(dbEquipped).length > 0 ? dbEquipped :
                          Object.keys(equipped).length > 0 ? equipped :
                          {
                            primary_weapon: { name: 'Iron Sword', type: 'weapon' },
                            armor: { name: 'Leather Armor', type: 'armor' }
                          };

  // Function to render item details
  const renderItemDetails = (item: any) => {
    if (!item) return null;

    const properties = item.properties || {};
    const isSelected = selectedItem === item.id;

    return (
      <div className={`item-details ${isSelected ? 'expanded' : 'collapsed'}`}>
        {item.description && (
          <div className="item-description">
            <strong>Description:</strong> {item.description}
          </div>
        )}
        
        {properties.Damage && (
          <div className="item-damage">
            <strong>Damage:</strong> {properties.Damage}
          </div>
        )}
        
        {properties.Range && (
          <div className="item-range">
            <strong>Range:</strong> {properties.Range}
          </div>
        )}
        
        {properties.Trait && (
          <div className="item-trait">
            <strong>Trait:</strong> {properties.Trait}
          </div>
        )}
        
        {properties.Burden && (
          <div className="item-burden">
            <strong>Burden:</strong> {properties.Burden}
          </div>
        )}
        
        {properties.Tier && (
          <div className="item-tier">
            <strong>Tier:</strong> {properties.Tier}
          </div>
        )}
        
        {properties.Base_Score && (
          <div className="item-base-score">
            <strong>Base Score:</strong> {properties.Base_Score}
          </div>
        )}
        
        {properties.Feature && (
          <div className="item-feature">
            <strong>Feature:</strong> {properties.Feature.Feature_Name} - {properties.Feature.Effect}
          </div>
        )}
        
        {/* Show all properties for debugging */}
        {Object.keys(properties).length > 0 && (
          <div className="item-all-properties">
            <strong>All Properties:</strong>
            <div className="ml-2 mt-1">
              {Object.entries(properties).map(([key, value]) => (
                <div key={key} className="text-sm">
                  <strong>{key}:</strong> {String(value)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="inventory-panel">
      <div className="panel-header">
        <h3>Inventory</h3>
        {loading && <span className="text-xs text-blue-400">Loading...</span>}
        {error && <span className="text-xs text-red-400">Error: {error}</span>}
      </div>
      
      <div className="panel-content">
        {/* Equipped Items */}
        <div className="equipped-section">
          <h4 className="section-title">Equipped</h4>
          <div className="equipped-items">
            {displayEquipped.primary_weapon && (
              <div className="equipped-item">
                <div 
                  className="item-info clickable" 
                  onClick={() => setSelectedItem(selectedItem === 'primary_weapon' ? null : 'primary_weapon')}
                >
                  <span className="item-name">{displayEquipped.primary_weapon.name}</span>
                  <span className="item-type">Primary Weapon</span>
                  <span className="expand-icon">{selectedItem === 'primary_weapon' ? '▼' : '▶'}</span>
                </div>
                {renderItemDetails(displayEquipped.primary_weapon)}
              </div>
            )}
            {displayEquipped.secondary_weapon && (
              <div className="equipped-item">
                <div 
                  className="item-info clickable" 
                  onClick={() => setSelectedItem(selectedItem === 'secondary_weapon' ? null : 'secondary_weapon')}
                >
                  <span className="item-name">{displayEquipped.secondary_weapon.name}</span>
                  <span className="item-type">Secondary Weapon</span>
                  <span className="expand-icon">{selectedItem === 'secondary_weapon' ? '▼' : '▶'}</span>
                </div>
                {renderItemDetails(displayEquipped.secondary_weapon)}
              </div>
            )}
            {displayEquipped.armor && (
              <div className="equipped-item">
                <div 
                  className="item-info clickable" 
                  onClick={() => setSelectedItem(selectedItem === 'armor' ? null : 'armor')}
                >
                  <span className="item-name">{displayEquipped.armor.name}</span>
                  <span className="item-type">Armor</span>
                  <span className="expand-icon">{selectedItem === 'armor' ? '▼' : '▶'}</span>
                </div>
                {renderItemDetails(displayEquipped.armor)}
              </div>
            )}
          </div>
        </div>

        {/* Inventory Items */}
        <div className="inventory-section">
          <h4 className="section-title">Items</h4>
          <div className="inventory-items">
            {displayInventory.map((item) => (
              <div key={item.id} className="inventory-item">
                <div 
                  className="item-info clickable" 
                  onClick={() => setSelectedItem(selectedItem === item.id ? null : item.id)}
                >
                  <span className="item-name">{item.name}</span>
                  <span className="item-quantity">x{item.quantity}</span>
                  <span className="item-type">{item.type}</span>
                  <span className="expand-icon">{selectedItem === item.id ? '▼' : '▶'}</span>
                </div>
                {renderItemDetails(item)}
              </div>
            ))}
          </div>
        </div>

        {/* Placeholder for future functionality */}
        <div className="inventory-actions">
          <p className="text-xs text-gray-400 mt-4">
            💡 Inventory management will be integrated with the AI chat system
          </p>
        </div>
      </div>
    </div>
  );
}
