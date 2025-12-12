// ==================== DATABASE (IndexedDB) ====================

let db; // IndexedDB instance

// Initialize IndexedDB
function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("APITestingDB", 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      db = event.target.result;

      // Create object store for saved requests
      if (!db.objectStoreNames.contains("savedRequests")) {
        const objectStore = db.createObjectStore("savedRequests", {
          keyPath: "id",
          autoIncrement: true,
        });
        objectStore.createIndex("name", "name", { unique: false });
        objectStore.createIndex("folder", "folder", { unique: false });
        objectStore.createIndex("timestamp", "timestamp", { unique: false });
      }
    };
  });
}

// Get all unique folders
async function getAllFolders() {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["savedRequests"], "readonly");
    const objectStore = transaction.objectStore("savedRequests");
    const request = objectStore.getAll();

    request.onsuccess = () => {
      const requests = request.result;
      const folders = [
        ...new Set(requests.map((r) => r.folder).filter((f) => f)),
      ];
      resolve(folders);
    };

    request.onerror = () => reject(request.error);
  });
}

// Get all saved requests
async function getAllSavedRequests() {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["savedRequests"], "readonly");
    const objectStore = transaction.objectStore("savedRequests");
    const request = objectStore.getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Save request to IndexedDB
async function saveRequestToDB(requestData) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["savedRequests"], "readwrite");
    const objectStore = transaction.objectStore("savedRequests");
    const request = objectStore.add(requestData);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Get a saved request by ID
async function getSavedRequestById(id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["savedRequests"], "readonly");
    const objectStore = transaction.objectStore("savedRequests");
    const request = objectStore.get(id);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Delete a saved request
async function deleteSavedRequestById(id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["savedRequests"], "readwrite");
    const objectStore = transaction.objectStore("savedRequests");
    const request = objectStore.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
