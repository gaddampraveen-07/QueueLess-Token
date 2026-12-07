import React from 'react';

export const TokenStatusBadge = ({ status }) => {
  switch (status) {
    case 'WAITING':
      return <span className="badge badge-waiting">● Waiting</span>;
    case 'SERVING':
      return <span className="badge badge-serving live-pulse">▶ Serving</span>;
    case 'COMPLETED':
      return <span className="badge badge-completed">✓ Completed</span>;
    case 'SKIPPED':
      return <span className="badge badge-skipped">↷ Skipped</span>;
    case 'CANCELLED':
      return <span className="badge badge-cancelled">✕ Cancelled</span>;
    default:
      return <span className="badge">{status}</span>;
  }
};

export const QueueStatusBadge = ({ status }) => {
  switch (status) {
    case 'ACTIVE':
      return <span className="badge badge-active">● Queue Open</span>;
    case 'PAUSED':
      return <span className="badge badge-paused">⏸ Paused</span>;
    case 'CLOSED':
      return <span className="badge badge-closed">⊘ Closed</span>;
    default:
      return <span className="badge">{status}</span>;
  }
};
