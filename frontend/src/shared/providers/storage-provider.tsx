import React, { createContext, useCallback, useContext, useMemo } from "react";
import { storageUtils, StorageValue } from "../../lib/storage.utils";
import { useQueryClient } from "@tanstack/react-query";

const StorageContext = createContext<any>(undefined);

export const useStorage = () => {
  const context = useContext(StorageContext);
  if (!context) {
    throw new Error("useStorage must be used within a StorageProvider");
  }
  return context;
};

export const StorageProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const queryClient = useQueryClient();
  const getItem = useCallback((key: string): StorageValue => {
    return storageUtils.getItem(key);
  }, []);

  const setItem = useCallback((key: string, value: StorageValue, persistent = true) => {
    storageUtils.setItem(key, value, persistent);
  }, []);

  const removeItem = useCallback((key: string) => {
    storageUtils.removeItem(key);
  }, []);

  const clearAll = useCallback(() => {
    storageUtils.clearAll();
    queryClient.clear();
  }, []);

  const setMultipleItems = useCallback((data: Record<string, StorageValue>, persistent = true) => {
    Object.entries(data).forEach(([k, v]) => storageUtils.setItem(k, v, persistent));
  }, []);

  const value = useMemo(() => ({
    getItem,
    setItem,
    setMultipleItems,
    removeItem,
    clearAll,
  }), [getItem, setItem, setMultipleItems, removeItem, clearAll]);

  return (
    <StorageContext.Provider value={value}>
      {children}
    </StorageContext.Provider>
  );
};
