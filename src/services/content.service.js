/**
 * content.service.js
 * All content CRUD API calls.
 * Replace mock bodies with real apiClient calls when the backend is ready.
 */

import { store }   from '@/lib/store';
import { delay }   from '@/lib/mockData';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const generateId = () =>
  `content-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const toBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

// ─── Public API ───────────────────────────────────────────────────────────────

export async function uploadContent({
  title, subject, description, file,
  startTime, endTime, rotationDuration, teacher,
}) {
  await delay(1200);

  const allowed = ['image/jpeg', 'image/png', 'image/gif'];
  if (!allowed.includes(file.type))
    throw new Error('Invalid file type. Only JPG, PNG, and GIF are allowed.');
  if (file.size > 10 * 1024 * 1024)
    throw new Error('File size exceeds the 10 MB limit.');

  const fileUrl = await toBase64(file);

  const newContent = {
    id:               generateId(),
    teacherId:        teacher.id,
    teacherName:      teacher.name,
    title,
    subject,
    description:      description || '',
    fileUrl,
    fileType:         file.type,
    fileName:         file.name,
    status:           'pending',
    startTime:        new Date(startTime).toISOString(),
    endTime:          new Date(endTime).toISOString(),
    rotationDuration: Number(rotationDuration) || 20,
    createdAt:        new Date().toISOString(),
    rejectionReason:  null,
  };

  store.add(newContent);
  return newContent;
}

export async function getAllContent({ status = '', search = '' } = {}) {
  await delay(500);
  let results = store.getAll();
  if (status && status !== 'all')
    results = results.filter((c) => c.status === status);
  if (search.trim()) {
    const q = search.toLowerCase();
    results = results.filter(
      (c) =>
        c.title.toLowerCase().includes(q)       ||
        c.subject.toLowerCase().includes(q)     ||
        c.teacherName.toLowerCase().includes(q),
    );
  }
  return [...results].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function getContentByTeacher(teacherId) {
  await delay(500);
  return store
    .getAll()
    .filter((c) => c.teacherId === teacherId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function getContentStats(teacherId = null) {
  await delay(300);
  const base = teacherId
    ? store.getAll().filter((c) => c.teacherId === teacherId)
    : store.getAll();
  return {
    total:    base.length,
    pending:  base.filter((c) => c.status === 'pending').length,
    approved: base.filter((c) => c.status === 'approved').length,
    rejected: base.filter((c) => c.status === 'rejected').length,
  };
}

export async function getPendingContent() {
  await delay(500);
  return store
    .getAll()
    .filter((c) => c.status === 'pending')
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function getLiveContent(teacherId) {
  await delay(600);
  const now = new Date();
  return store
    .getAll()
    .filter(
      (c) =>
        c.teacherId === teacherId &&
        c.status    === 'approved' &&
        new Date(c.startTime) <= now &&
        new Date(c.endTime)   >= now,
    )
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
}

export async function getContentById(id) {
  await delay(300);
  const item = store.findById(id);
  if (!item) throw new Error('Content not found.');
  return { ...item };
}
