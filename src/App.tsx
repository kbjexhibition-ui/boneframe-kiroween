import React from 'react';
import { WorkspaceShell } from './core/WorkspaceShell';
import { contractSentinelPlugin } from '../apps/contract-sentinel';
import { incidentPostmortemPlugin } from '../apps/incident-postmortem';

export default function App() {
  return (
    <WorkspaceShell
      plugins={[contractSentinelPlugin, incidentPostmortemPlugin]}
    />
  );
}
