/**
 * approval.service.js
 * Principal approval / rejection workflow.
 * Replace mock bodies with real apiClient calls when the backend is ready.
 */

import { store } from '@/lib/store';
import { delay } from '@/lib/mockData';

async function updateStatus(id, status, rejectionReason = null) {
  await delay(700);
  const item = store.findById(id);
  if (!item) throw new Error('Content not found.');
  const patch = { status };
  if (rejectionReason !== null) patch.rejectionReason = rejectionReason;
  return store.update(id, patch);
}

/** Approve a content item. */
export async function approveContent(contentId) {
  return updateStatus(contentId, 'approved');
}

/** Reject a content item – reason is mandatory. */
export async function rejectContent(contentId, reason) {
  if (!reason?.trim()) throw new Error('A rejection reason is required.');
  return updateStatus(contentId, 'rejected', reason);
}
