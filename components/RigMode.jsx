'use client';
import { createContext, useContext, useState } from 'react';

// Whether the hero shows the finished character or its rig. The Work tabs and
// the hero's own checkbox both change it.
const RigMode = createContext([false, () => {}]);
export const useRigMode = () => useContext(RigMode);

export default function RigModeProvider({ children }) {
  const mode = useState(false);
  return <RigMode value={mode}>{children}</RigMode>;
}
