// src/components/DefinitionPopup.tsx
import React from 'react';
import './DefinitionPopup.css';

interface DefinitionPopupProps {
  content: string;
  position: { x: number; y: number };
  isVisible: boolean;
}

export const DefinitionPopup: React.FC<DefinitionPopupProps> = ({
  content,
  position,
  isVisible,
}) => {
  if (!isVisible || !content) {
    return null;
  }

  return (
    <div
      className="definition-popup"
      style={{ left: position.x, top: position.y }}
    >
      <p>{content}</p>
    </div>
  );
};
