import React from 'react';
import { WorkspaceShell } from './core/WorkspaceShell';
import { contractSentinelPlugin } from './apps/contractSentinel';
import { incidentPostmortemPlugin } from './apps/incidentPostmortem';

export default function App() {
  return (
    <WorkspaceShell
      plugins={[contractSentinelPlugin, incidentPostmortemPlugin]}
    />
  );
}
