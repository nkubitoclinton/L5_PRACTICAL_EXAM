export const formatDate = (date, options = {}) => {
  const d = date ? new Date(date) : new Date();
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: options.weekday ? 'long' : undefined,
  });
};

export const formatDateShort = (date) => {
  const d = date ? new Date(date) : new Date();
  return d.toISOString().split('T')[0];
};

export const todayISO = () => {
  const d = new Date();
  const tzOffset = d.getTimezoneOffset() * 60000;
  const localISOTime = new Date(d - tzOffset).toISOString();
  return localISOTime.slice(0, 10);
};

export const statusBadgeClass = (status) => {
  switch (status) {
    case 'Present': return 'badge-present';
    case 'Absent': return 'badge-absent';
    case 'Late': return 'badge-late';
    default: return 'badge';
  }
};

export const validateEmail = (email) => {
  return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email);
};

export const validateRequired = (value) => {
  return value !== null && value !== undefined && String(value).trim() !== '';
};
