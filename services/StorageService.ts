
import { createMMKV } from 'react-native-mmkv';

// High-performance synchronous storage
export const storage = createMMKV();

export const StorageService = {
    getString: (key: string): string | undefined => {
        return storage.getString(key);
    },

    setString: (key: string, value: string): void => {
        storage.set(key, value);
    },

    getObject: <T>(key: string): T | undefined => {
        const value = storage.getString(key);
        return value ? JSON.parse(value) : undefined;
    },

    setObject: <T>(key: string, value: T): void => {
        storage.set(key, JSON.stringify(value));
    },

    delete: (key: string): void => {
        storage.remove(key);
    },

    clear: (): void => {
        storage.clearAll();
    },

    getAllKeys: (): string[] => {
        return storage.getAllKeys();
    },

    // Export all data as JSON (for backup feature)
    exportAll: (): Record<string, any> => {
        const keys = storage.getAllKeys();
        const data: Record<string, any> = {};

        keys.forEach((key) => {
            const value = storage.getString(key);
            if (value) {
                try {
                    data[key] = JSON.parse(value);
                } catch {
                    data[key] = value;
                }
            }
        });

        return data;
    },

    // Import data from JSON (for restore feature)
    importAll: (data: Record<string, any>): void => {
        Object.entries(data).forEach(([key, value]) => {
            if (typeof value === 'string') {
                storage.set(key, value);
            } else {
                storage.set(key, JSON.stringify(value));
            }
        });
    },
};
