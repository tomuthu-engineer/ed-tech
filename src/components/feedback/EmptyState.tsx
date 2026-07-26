import React from 'react';
import { StatePlaceholder } from './StatePlaceholder';
import type { IconName } from '../icon/Icon';

type EmptyStateProps = {
  icon?: IconName;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ icon = 'search', title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <StatePlaceholder icon={icon} title={title} description={description} actionLabel={actionLabel} onAction={onAction} />
  );
}
