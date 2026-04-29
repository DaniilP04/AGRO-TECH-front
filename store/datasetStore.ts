import { create } from 'zustand';

interface DatasetState {
  fieldsData: any | null;
  setFieldsData: (data: any) => void;
}

export const useDatasetStore = create<DatasetState>((set) => ({
  fieldsData: null,
  setFieldsData: (data) => set({ fieldsData: data }),
}));