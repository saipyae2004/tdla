import { useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import {
  createTask, updateTask, deleteTask,
  createProject, deleteProject,
  wipeWorkspace,
} from '../firestore';
import { useCollection } from '../hooks/useCollection';
import Sidebar from './Sidebar';
import Dashboard from './Dashboard';
import Tasks from './Tasks';
import Projects from './Projects';
import Stats from './Stats';
import TaskModal from './TaskModal';
import ProjectModal from './ProjectModal';
import Assistant from './Assistant';

export default function AppShell({ user }) {
  const [tasks, tasksLoading] = useCollection('tasks', user.uid);
  const [projects, projectsLoading] = useCollection('projects', user.uid);

  const [page, setPage] = useState('dashboard');
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [projectModalOpen, setProjectModalOpen] = useState(false);

  const handleCreateTask = (data) => createTask(user.uid, data);
  const handleUpdateTask = (id, changes) => updateTask(id, changes);
  const handleDeleteTask = (id) => deleteTask(id);

  const handleCreateProject = async (data) => {
    await createProject(user.uid, data);
    setProjectModalOpen(false);
  };

  const handleDeleteProject = (id) => {
    const owned = tasks.filter((t) => t.project === id);
    return deleteProject(id, owned);
  };

  const openNewTask = () => { setEditingTask(null); setTaskModalOpen(true); };
  const openEditTask = (task) => { setEditingTask(task); setTaskModalOpen(true); };
  const closeTaskModal = () => { setTaskModalOpen(false); setEditingTask(null); };

  const handleSaveTask = async (data) => {
    if (editingTask) {
      await handleUpdateTask(editingTask.id, data);
    } else {
      await handleCreateTask(data);
    }
    closeTaskModal();
  };

  const handleSignOut = () => signOut(auth);
  const handleResetWorkspace = () => wipeWorkspace(user.uid);

  if (tasksLoading || projectsLoading) {
    return (
      <div className="app">
        <Sidebar
          page={page}
          onPageChange={setPage}
          taskCount={0}
          projectCount={0}
          onSignOut={handleSignOut}
        />
        <div className="main-content">
          <div style={{
            paddingTop: 80, textAlign: 'center',
            fontFamily: 'var(--serif)', fontStyle: 'italic',
            color: 'var(--mute)', fontSize: 16,
          }}>
            loading your workspace…
          </div>
        </div>
      </div>
    );
  }

  let pageContent;
  if (page === 'dashboard') {
    pageContent = <Dashboard tasks={tasks} onNewTask={openNewTask} onViewAllTasks={() => setPage('tasks')} />;
  } else if (page === 'tasks') {
    pageContent = (
      <Tasks
        tasks={tasks}
        projects={projects}
        onNewTask={openNewTask}
        onEditTask={openEditTask}
        onUpdateTask={handleUpdateTask}
        onDeleteTask={handleDeleteTask}
      />
    );
  } else if (page === 'projects') {
    pageContent = (
      <Projects
        projects={projects}
        tasks={tasks}
        onNewProject={() => setProjectModalOpen(true)}
        onDeleteProject={handleDeleteProject}
      />
    );
  } else if (page === 'stats') {
    pageContent = <Stats tasks={tasks} />;
  }

  return (
    <div className="app">
      <Sidebar
        page={page}
        onPageChange={setPage}
        taskCount={tasks.length}
        projectCount={projects.length}
        onSignOut={handleSignOut}
        onResetWorkspace={handleResetWorkspace}
      />
      {pageContent}
      {taskModalOpen && (
        <TaskModal
          key={editingTask?.id ?? 'new'}
          task={editingTask}
          projects={projects}
          onClose={closeTaskModal}
          onSave={handleSaveTask}
        />
      )}
      {projectModalOpen && (
        <ProjectModal
          onClose={() => setProjectModalOpen(false)}
          onCreate={handleCreateProject}
        />
      )}
      <Assistant
        tasks={tasks}
        projects={projects}
        onCreateTask={handleCreateTask}
      />
    </div>
  );
}
