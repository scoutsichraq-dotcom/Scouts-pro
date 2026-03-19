import React, { useState } from 'react';
import { Project, Member, Equipment, FinancialTransaction } from '../types';
import { ProjectsList } from './projects/ProjectsList';
import { ProjectDetails } from './projects/ProjectDetails';
import { ProjectForm } from './projects/ProjectForm';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  members: Member[];
  equipment: Equipment[];
  financialTransactions: FinancialTransaction[];
  onAddTransaction: (t: FinancialTransaction) => void;
}

export const ProjectsManagement: React.FC<Props> = ({
  projects,
  setProjects,
  members,
  equipment,
  onAddTransaction
}) => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const handleCreateProject = (projectData: Partial<Project>) => {
    const newProject: Project = {
      ...projectData,
      id: `PRJ-${Date.now()}`,
      projectNumber: `PRJ-${new Date().getFullYear()}-${String(projects.length + 1).padStart(3, '0')}`,
      progress: 0,
      tasks: [],
      participants: [],
      finances: [],
      equipment: [],
      documents: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as Project;
    
    setProjects([...projects, newProject]);
    setShowForm(false);
  };

  const handleUpdateProject = (projectData: Partial<Project>) => {
    if (!editingProject) return;
    
    setProjects(projects.map(p => 
      p.id === editingProject.id 
        ? { ...p, ...projectData, updatedAt: new Date().toISOString() } 
        : p
    ));
    setEditingProject(null);
    setShowForm(false);
  };

  const handleDeleteProject = (projectId: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المشروع؟ ستحذف جميع البيانات المتعلقة به.')) {
      setProjects(projects.filter(p => p.id !== projectId));
      if (selectedProject?.id === projectId) {
        setSelectedProject(null);
      }
    }
  };

  const handleUpdateProjectDetails = (updatedProject: Project) => {
    setProjects(projects.map(p => p.id === updatedProject.id ? updatedProject : p));
    setSelectedProject(updatedProject);
  };

  return (
    <div className="relative min-h-screen">
      {/* Global Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-indigo-600/5 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] bg-purple-600/5 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 space-y-6">
        <AnimatePresence mode="wait">
        {selectedProject ? (
          <motion.div
            key="details"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <ProjectDetails 
              project={selectedProject} 
              onBack={() => setSelectedProject(null)}
              onUpdate={handleUpdateProjectDetails}
              members={members}
              equipment={equipment}
              onAddTransaction={onAddTransaction}
            />
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <ProjectsList 
              projects={projects}
              onSelectProject={setSelectedProject}
              onCreateClick={() => setShowForm(true)}
              onEditClick={(p) => { setEditingProject(p); setShowForm(true); }}
              onDeleteClick={handleDeleteProject}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {showForm && (
        <ProjectForm
          initialData={editingProject}
          onSave={editingProject ? handleUpdateProject : handleCreateProject}
          onClose={() => {
            setShowForm(false);
            setEditingProject(null);
          }}
        />
      )}
      </div>
    </div>
  );
};
