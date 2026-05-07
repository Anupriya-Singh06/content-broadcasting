/**
 * Mock API layer — mirrors the real service contracts exactly.
 * Swap out by replacing httpClient in services/*.service.js.
 *
 * This file simulates latency and typical server responses so the UI
 * can be developed and demonstrated without a real backend.
 */

const delay = (ms = 600) => new Promise((res) => setTimeout(res, ms));

// ─── Seeded data ──────────────────────────────────────────────────────────────

const USERS = [
  { id: 'u1', name: 'Alice Johnson', email: 'teacher@demo.com', role: 'teacher', password: 'password' },
  { id: 'u2', name: 'Principal Park', email: 'principal@demo.com', role: 'principal', password: 'password' },
];

let CONTENTS = Array.from({ length: 12 }, (_, i) => ({
  id: `c${i + 1}`,
  teacherId: 'u1',
  teacherName: 'Alice Johnson',
  title: [
    'Introduction to Algebra', 'Photosynthesis Explained', 'World War II Overview',
    'Newton\'s Laws of Motion', 'Shakespeare\'s Hamlet', 'Cell Biology Basics',
    'Trigonometry Fundamentals', 'French Revolution', 'Chemical Bonding',
    'The Solar System', 'Grammar & Punctuation', 'Data Structures 101',
  ][i],
  subject: ['Math', 'Science', 'History', 'Physics', 'English', 'Biology', 'Math', 'History', 'Chemistry', 'Science', 'English', 'CS'][i],
  description: 'An engaging lesson covering core concepts with visual aids and examples.',
  fileUrl: `https://picsum.photos/seed/${i + 10}/800/450`,
  fileType: 'image/jpeg',
  fileName: `lesson_${i + 1}.jpg`,
  status: ['pending', 'approved', 'approved', 'rejected', 'pending', 'approved', 'pending', 'approved', 'rejected', 'approved', 'pending', 'approved'][i],
  rejectionReason: i === 3 ? 'Content does not align with curriculum standards.' : i === 8 ? 'File quality too low.' : null,
  startTime: new Date(Date.now() - (i % 3) * 3600000).toISOString(),
  endTime: new Date(Date.now() + (3 - i % 3) * 3600000).toISOString(),
  rotationDuration: 30,
  createdAt: new Date(Date.now() - i * 86400000).toISOString(),
}));

// ─── Token store ──────────────────────────────────────────────────────────────
const TOKENS = {};
let tokenCounter = 1;

function makeToken(user) {
  const token = `mock_token_${tokenCounter++}_${user.id}`;
  TOKENS[token] = user;
  return token;
}
function getUserFromToken(token) {
  return TOKENS[token] || null;
}

// ─── Mock API ─────────────────────────────────────────────────────────────────

export const mockApi = {
  // AUTH
  login: async ({ email, password }) => {
    await delay(800);
    const user = USERS.find((u) => u.email === email && u.password === password);
    if (!user) throw { message: 'Invalid email or password.', status: 401 };
    const { password: _, ...safeUser } = user;
    const token = makeToken(safeUser);
    return { token, user: safeUser };
  },

  getProfile: async (token) => {
    await delay(300);
    const user = getUserFromToken(token);
    if (!user) throw { message: 'Unauthorized', status: 401 };
    return user;
  },

  // CONTENT — teacher
  uploadContent: async (formData) => {
    await delay(1200);
    const title = formData.get('title');
    const subject = formData.get('subject');
    const description = formData.get('description');
    const startTime = formData.get('startTime');
    const endTime = formData.get('endTime');
    const rotationDuration = formData.get('rotationDuration');
    const newItem = {
      id: `c${Date.now()}`,
      teacherId: 'u1',
      teacherName: 'Alice Johnson',
      title,
      subject,
      description,
      fileUrl: `https://picsum.photos/seed/${Date.now()}/800/450`,
      fileType: 'image/jpeg',
      fileName: 'uploaded_file.jpg',
      status: 'pending',
      rejectionReason: null,
      startTime,
      endTime,
      rotationDuration: Number(rotationDuration) || 30,
      createdAt: new Date().toISOString(),
    };
    CONTENTS.unshift(newItem);
    return newItem;
  },

  getMyContent: async ({ page = 1, limit = 10, status } = {}) => {
    await delay(500);
    let items = CONTENTS.filter((c) => c.teacherId === 'u1');
    if (status) items = items.filter((c) => c.status === status);
    const total = items.length;
    items = items.slice((page - 1) * limit, page * limit);
    return { items, total, page, limit };
  },

  getContentById: async (id) => {
    await delay(400);
    const item = CONTENTS.find((c) => c.id === id);
    if (!item) throw { message: 'Content not found.', status: 404 };
    return item;
  },

  getAllContent: async ({ page = 1, limit = 10, status, search } = {}) => {
    await delay(500);
    let items = [...CONTENTS];
    if (status) items = items.filter((c) => c.status === status);
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (c) => c.title.toLowerCase().includes(q) || c.subject.toLowerCase().includes(q)
      );
    }
    const total = items.length;
    items = items.slice((page - 1) * limit, page * limit);
    return { items, total, page, limit };
  },

  getPendingContent: async ({ page = 1, limit = 10 } = {}) => {
    await delay(500);
    let items = CONTENTS.filter((c) => c.status === 'pending');
    const total = items.length;
    items = items.slice((page - 1) * limit, page * limit);
    return { items, total, page, limit };
  },

  getLiveContent: async (teacherId) => {
    await delay(600);
    const now = new Date();
    const items = CONTENTS.filter(
      (c) =>
        c.teacherId === teacherId &&
        c.status === 'approved' &&
        new Date(c.startTime) <= now &&
        new Date(c.endTime) >= now
    );
    return { items };
  },

  getDashboardStats: async () => {
    await delay(400);
    const all = CONTENTS.filter((c) => c.teacherId === 'u1');
    return {
      total: all.length,
      pending: all.filter((c) => c.status === 'pending').length,
      approved: all.filter((c) => c.status === 'approved').length,
      rejected: all.filter((c) => c.status === 'rejected').length,
    };
  },

  getPrincipalStats: async () => {
    await delay(400);
    return {
      total: CONTENTS.length,
      pending: CONTENTS.filter((c) => c.status === 'pending').length,
      approved: CONTENTS.filter((c) => c.status === 'approved').length,
      rejected: CONTENTS.filter((c) => c.status === 'rejected').length,
    };
  },

  // APPROVAL
  approveContent: async (contentId) => {
    await delay(700);
    const item = CONTENTS.find((c) => c.id === contentId);
    if (!item) throw { message: 'Content not found.', status: 404 };
    item.status = 'approved';
    return item;
  },

  rejectContent: async (contentId, reason) => {
    await delay(700);
    const item = CONTENTS.find((c) => c.id === contentId);
    if (!item) throw { message: 'Content not found.', status: 404 };
    item.status = 'rejected';
    item.rejectionReason = reason;
    return item;
  },
};

export default mockApi;
