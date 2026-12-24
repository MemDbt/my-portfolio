'use client';
import { createContext, useContext, useState } from 'react';

// Which look the hero has: 'animation', 'rigging' or 'video'. The Work tabs and
// the hero's own checkbox both change it.
const HeroView = createContext(['animation', () => {}]);
export const useHeroView = () => useContext(HeroView);

export default function HeroViewProvider({ children }) {
  const view = useState('animation');
  return <HeroView value={view}>{children}</HeroView>;
}
