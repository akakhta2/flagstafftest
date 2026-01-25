import { AES, enc } from "crypto-js";

const localStorageKey = "flagStaffAppStorage";
const secretKey = "$2a$07$HO1TsuReMj5v1rfDV2AGJumWo8mq6.tmTjsNtViW1.Z7rmqukT202";

export type StorageValue = string | number | boolean | object | null;

function loadStore(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(localStorageKey) ?? "{}");
  } catch {
    return {};
  }
}

function saveStore(store: Record<string, string>) {
  localStorage.setItem(localStorageKey, JSON.stringify(store));
}

export const storageUtils = {
  getItem: (key: string): StorageValue => {
    const store = loadStore();
    const encryptedValue = store[key];
    if (!encryptedValue) return null;

    try {
      const decrypted = AES.decrypt(encryptedValue, secretKey).toString(enc.Utf8);
      return JSON.parse(decrypted);
    } catch {
      return null;
    }
  },

  setItem: (key: string, value: StorageValue, persistent = true) => {
    const store = loadStore();
    const encryptedValue = AES.encrypt(JSON.stringify(value), secretKey).toString();
    store[key] = encryptedValue;

    if (persistent) {
      saveStore(store);
    }
  },

  removeItem: (key: string) => {
    const store = loadStore();
    delete store[key];
    saveStore(store);
  },

  clearAll: () => {
    localStorage.removeItem(localStorageKey);
  }
};
