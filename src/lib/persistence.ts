import { ProjectState } from '../types';

const STORAGE_KEY = 'vengeance_studio_project';

export interface PersistentState {
  metadata: Omit<ProjectState, 'isGenerating'>;
}

export async function saveProject(state: ProjectState) {
  try {
    const { isGenerating, ...metadata } = state;
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      metadata
    }));
  } catch (error) {
    console.error('Autosave failed:', error);
  }
}

export async function loadProject(): Promise<Partial<ProjectState> | null> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const data: PersistentState = JSON.parse(raw);

    return {
      ...data.metadata
    };
  } catch (error) {
    console.error('Failed to load project:', error);
    return null;
  }
}

export async function clearProject() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.clear();
  } catch (error) {
    console.error('Failed to clear local storage:', error);
  }
}

export async function exportProject(state: ProjectState) {
  const { isGenerating, ...metadata } = state;

  const exportData = {
    metadata,
    version: '1.0'
  };

  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vengeance_project_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importProject(file: File): Promise<ProjectState | null> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);

        resolve({
          ...data.metadata,
          isGenerating: false
        } as ProjectState);
      } catch (err) {
        console.error('Failed to parse project file:', err);
        resolve(null);
      }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
}
