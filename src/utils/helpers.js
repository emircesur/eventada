import { v4 as uuidv4 } from 'uuid';

export const generateId = () => uuidv4();

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
};

export const getCountdown = (targetDate) => {
  if (!targetDate) return null;
  const now = new Date();
  const target = new Date(targetDate);
  const diff = target - now;

  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true };

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    passed: false
  };
};

export const downloadFile = (content, filename, mimeType = 'text/plain') => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const readFileAsText = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsText(file);
  });
};

export const attendeeToCSVRow = (a) => {
  const escape = (val) => `"${String(val || '').replace(/"/g, '""')}"`;
  return [
    escape(a.name), escape(a.email), escape(a.phone), escape(a.rsvp),
    escape(a.dietary), escape(a.accessibility), escape(a.vip ? 'Yes' : 'No'),
    escape((a.tags || []).join('; ')), escape(a.notes)
  ].join(',');
};

export const attendeesCSVHeader = 'Name,Email,Phone,RSVP,Dietary Restrictions,Accessibility,VIP,Tags,Notes';

export const RSVP_OPTIONS = ['Pending', 'Confirmed', 'Declined', 'Maybe'];

export const RSVP_COLORS = {
  Pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  Confirmed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  Declined: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  Maybe: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
};
