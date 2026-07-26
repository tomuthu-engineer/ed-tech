import React from 'react';
import { StatePlaceholder } from './StatePlaceholder';
import { ApiError } from '../../api/client';

type ErrorStateProps = {
  error?: unknown;
  onRetry?: () => void;
};

export function ErrorState({ error, onRetry }: ErrorStateProps) {
  const isOffline = error instanceof ApiError && error.code === 'OFFLINE';
  const message = error instanceof Error ? error.message : 'Please try again in a moment.';

  return (
    <StatePlaceholder
      icon={isOffline ? 'wifiOff' : 'alert'}
      title={isOffline ? 'You’re offline' : 'Something went wrong'}
      description={message}
      actionLabel={onRetry ? 'Try again' : undefined}
      onAction={onRetry}
      tone="error"
    />
  );
}
