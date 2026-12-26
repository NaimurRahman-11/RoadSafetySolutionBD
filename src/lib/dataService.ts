import { apiStoreAdapter } from './adapters/apiStoreAdapter';
import { localStoreAdapter } from './adapters/localStoreAdapter';

const STORAGE_MODE = (import.meta.env.VITE_STORAGE_MODE as string | undefined) || 'local';

export const dataService = STORAGE_MODE === 'api' ? apiStoreAdapter : localStoreAdapter;
export const isDemoMode = STORAGE_MODE !== 'api';
