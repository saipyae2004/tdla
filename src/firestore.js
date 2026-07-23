import {
  addDoc, collection, deleteDoc, doc, getDocs, query, serverTimestamp, updateDoc, where, writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';

export const createTask = (userId, data) =>
  addDoc(collection(db, 'tasks'), {
    ownerId: userId,
    title: data.title || '',
    desc: data.desc || '',
    status: data.status || 'todo',
    priority: data.priority || 'medium',
    due: data.due || '',
    project: data.project || null,
    assignee: data.assignee || '',
    createdAt: serverTimestamp(),
  });

export const updateTask = (taskId, changes) =>
  updateDoc(doc(db, 'tasks', taskId), changes);

export const deleteTask = (taskId) =>
  deleteDoc(doc(db, 'tasks', taskId));

export const createProject = (userId, data) =>
  addDoc(collection(db, 'projects'), {
    ownerId: userId,
    name: data.name,
    color: data.color,
    createdAt: serverTimestamp(),
  });

export const deleteProject = async (projectId, ownedTasks) => {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'projects', projectId));
  for (const t of ownedTasks) {
    batch.update(doc(db, 'tasks', t.id), { project: null });
  }
  return batch.commit();
};

export async function wipeWorkspace(userId) {
  const collections = ['tasks', 'projects'];
  const batch = writeBatch(db);
  for (const name of collections) {
    const q = query(collection(db, name), where('ownerId', '==', userId));
    const snap = await getDocs(q);
    snap.docs.forEach((d) => batch.delete(d.ref));
  }
  return batch.commit();
}

export async function seedDemoWorkspace(userId) {
  const today = new Date();
  const daysFromNow = (n) => {
    const d = new Date(today);
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  };

  const projectsData = [
    { name: 'Engineering', color: '#2d6a4f' },
    { name: 'Marketing',   color: '#1a4a7a' },
    { name: 'Design',      color: '#7c3aed' },
    { name: 'HR',          color: '#b5770d' },
    { name: 'Finance',     color: '#c0392b' },
  ];

  const projectRefs = await Promise.all(
    projectsData.map((p) => createProject(userId, p)),
  );
  const [eng, mkt, design, hr, fin] = projectRefs.map((r) => r.id);

  const tasksData = [
    { title: 'Q3 roadmap review',        desc: 'Review and finalize the product roadmap',           status: 'done',     priority: 'high',   due: daysFromNow(-2), project: eng },
    { title: 'Update brand guidelines',  desc: 'Refresh color palette and typography rules',        status: 'progress', priority: 'medium', due: daysFromNow(4),  project: design },
    { title: 'Prepare quarterly report', desc: 'Compile Q2 sales data and presentation slides',     status: 'done',     priority: 'high',   due: daysFromNow(0),  project: mkt },
    { title: 'Onboard new engineer',     desc: 'Set up accounts and run orientation session',       status: 'todo',     priority: 'medium', due: daysFromNow(1),  project: eng },
    { title: 'Send invoice to client',   desc: '',                                                  status: 'todo',     priority: 'high',   due: daysFromNow(-1), project: fin },
    { title: 'Design homepage mockup',   desc: 'First iteration of the new landing page',           status: 'progress', priority: 'medium', due: daysFromNow(5),  project: design },
    { title: 'Payroll processing',       desc: 'Run May payroll for all departments',               status: 'done',     priority: 'high',   due: daysFromNow(-5), project: fin },
    { title: 'Social media calendar',    desc: 'Plan posts for June across all channels',           status: 'todo',     priority: 'low',    due: daysFromNow(8),  project: mkt },
    { title: 'Team building event',      desc: 'Coordinate venue and activities for Q3 offsite',    status: 'todo',     priority: 'low',    due: daysFromNow(21), project: hr },
  ];

  await Promise.all(tasksData.map((t) => createTask(userId, t)));
}
