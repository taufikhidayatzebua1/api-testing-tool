// ==================== SAVE/LOAD FUNCTIONALITY ====================

// Initialize modals
function initializeModals() {
  // Save modal
  document
    .getElementById("closeSaveModal")
    .addEventListener("click", closeSaveModal);
  document
    .getElementById("cancelSaveBtn")
    .addEventListener("click", closeSaveModal);
  document
    .getElementById("confirmSaveBtn")
    .addEventListener("click", saveRequest);

  // Load modal
  document
    .getElementById("closeLoadModal")
    .addEventListener("click", closeLoadModal);
  document
    .getElementById("closeLoadBtn")
    .addEventListener("click", closeLoadModal);

  // Search functionality
  document
    .getElementById("searchSavedRequests")
    .addEventListener("input", filterSavedRequests);

  // Close modal when clicking outside
  window.addEventListener("click", (e) => {
    const saveModal = document.getElementById("saveModal");
    const loadModal = document.getElementById("loadModal");
    if (e.target === saveModal) closeSaveModal();
    if (e.target === loadModal) closeLoadModal();
  });
}

// Get current request configuration
function getCurrentRequestConfig() {
  const config = {
    method: document.getElementById("method").value,
    url: document.getElementById("url").value,
    params: collectTableData("param-check", "param-key", "param-value"),
    headers: collectTableData("header-check", "header-key", "header-value"),
    bodyType: document.querySelector('input[name="bodyType"]:checked').value,
    bodyContent: "",
    formData: {},
    authType: document.querySelector('input[name="authType"]:checked').value,
    authData: {},
  };

  // Collect body content
  if (config.bodyType === "json" || config.bodyType === "text") {
    config.bodyContent = document.getElementById("bodyJson").value;
  } else if (config.bodyType === "form") {
    config.formData = collectTableData(
      "formdata-check",
      "formdata-key",
      "formdata-value"
    );
  }

  // Collect auth data
  if (config.authType === "bearer") {
    config.authData.token = document.getElementById("bearerToken").value;
  } else if (config.authType === "basic") {
    config.authData.username = document.getElementById("basicUsername").value;
    config.authData.password = document.getElementById("basicPassword").value;
  } else if (config.authType === "apikey") {
    config.authData.keyName = document.getElementById("apiKeyName").value;
    config.authData.keyValue = document.getElementById("apiKeyValue").value;
    config.authData.location = document.getElementById("apiKeyLocation").value;
  }

  return config;
}

// Load request configuration into form
function loadRequestConfig(config) {
  // Set method and URL
  document.getElementById("method").value = config.method;
  document.getElementById("url").value = config.url;

  // Load params
  loadTableData("paramsBody", "param", config.params);

  // Load headers
  loadTableData("headersBody", "header", config.headers);

  // Load body type and content
  document.querySelector(
    `input[name="bodyType"][value="${config.bodyType}"]`
  ).checked = true;
  document
    .querySelector(`input[name="bodyType"][value="${config.bodyType}"]`)
    .dispatchEvent(new Event("change"));

  if (config.bodyType === "json" || config.bodyType === "text") {
    document.getElementById("bodyJson").value = config.bodyContent;
    updateLineNumbers();
  } else if (config.bodyType === "form") {
    loadTableData("formDataBody", "formdata", config.formData);
  }

  // Load auth type and data
  document.querySelector(
    `input[name="authType"][value="${config.authType}"]`
  ).checked = true;
  document
    .querySelector(`input[name="authType"][value="${config.authType}"]`)
    .dispatchEvent(new Event("change"));

  if (config.authType === "bearer") {
    document.getElementById("bearerToken").value = config.authData.token || "";
  } else if (config.authType === "basic") {
    document.getElementById("basicUsername").value =
      config.authData.username || "";
    document.getElementById("basicPassword").value =
      config.authData.password || "";
  } else if (config.authType === "apikey") {
    document.getElementById("apiKeyName").value = config.authData.keyName || "";
    document.getElementById("apiKeyValue").value =
      config.authData.keyValue || "";
    document.getElementById("apiKeyLocation").value =
      config.authData.location || "header";
  }
}

// Open save modal
function openSaveModal() {
  const modal = document.getElementById("saveModal");
  modal.style.display = "flex";

  // Load existing folders for autocomplete
  loadFolderList();

  // Clear previous input
  document.getElementById("requestName").value = "";
  document.getElementById("requestDescription").value = "";
  document.getElementById("requestFolder").value = "";

  // Focus on name input
  setTimeout(() => document.getElementById("requestName").focus(), 100);
}

// Close save modal
function closeSaveModal() {
  document.getElementById("saveModal").style.display = "none";
}

// Load folder list for autocomplete
async function loadFolderList() {
  const folders = await getAllFolders();
  const datalist = document.getElementById("folderList");
  datalist.innerHTML = folders
    .map((folder) => `<option value="${folder}">`)
    .join("");
}

// Save request to IndexedDB
async function saveRequest() {
  const name = document.getElementById("requestName").value.trim();
  const description = document
    .getElementById("requestDescription")
    .value.trim();
  const folder = document.getElementById("requestFolder").value.trim();

  if (!name) {
    alert("Please enter a request name");
    return;
  }

  const requestData = {
    name,
    description,
    folder: folder || "Uncategorized",
    config: getCurrentRequestConfig(),
    timestamp: new Date().toISOString(),
  };

  try {
    await saveRequestToDB(requestData);
    closeSaveModal();
    alert(`✅ Request "${name}" saved successfully!`);
  } catch (error) {
    alert("❌ Failed to save request: " + error);
  }
}

// Open load modal
async function openLoadModal() {
  const modal = document.getElementById("loadModal");
  modal.style.display = "flex";

  await displaySavedRequests();
  await updateFolderFilter();
}

// Close load modal
function closeLoadModal() {
  document.getElementById("loadModal").style.display = "none";
  document.getElementById("searchSavedRequests").value = "";
}

// Display saved requests
async function displaySavedRequests(filterFolder = "all", searchTerm = "") {
  const requests = await getAllSavedRequests();
  const container = document.getElementById("savedRequestsList");

  if (requests.length === 0) {
    container.innerHTML =
      '<p class="empty-state">No saved requests yet. Save your first request!</p>';
    return;
  }

  // Filter requests
  let filtered = requests;

  if (filterFolder !== "all") {
    filtered = filtered.filter((r) => r.folder === filterFolder);
  }

  if (searchTerm) {
    const term = searchTerm.toLowerCase();
    filtered = filtered.filter(
      (r) =>
        r.name.toLowerCase().includes(term) ||
        r.description.toLowerCase().includes(term) ||
        r.config.url.toLowerCase().includes(term)
    );
  }

  if (filtered.length === 0) {
    container.innerHTML = '<p class="empty-state">No requests found.</p>';
    return;
  }

  // Group by folder
  const grouped = filtered.reduce((acc, req) => {
    const folder = req.folder || "Uncategorized";
    if (!acc[folder]) acc[folder] = [];
    acc[folder].push(req);
    return acc;
  }, {});

  container.innerHTML = Object.entries(grouped)
    .map(
      ([folder, reqs]) => `
        <div class="folder-group">
            <div class="folder-title">📁 ${folder}</div>
            ${reqs
              .map(
                (req) => `
                <div class="saved-request-item">
                    <div class="saved-request-info">
                        <div class="saved-request-name">
                            <span class="request-method-badge ${
                              req.config.method
                            }">${req.config.method}</span>
                            ${req.name}
                        </div>
                        <div class="saved-request-url">${req.config.url}</div>
                        ${
                          req.description
                            ? `<div class="saved-request-desc">${req.description}</div>`
                            : ""
                        }
                        <div class="saved-request-time">Saved: ${new Date(
                          req.timestamp
                        ).toLocaleString()}</div>
                    </div>
                    <div class="saved-request-actions">
                        <button onclick="loadSavedRequest(${
                          req.id
                        })" class="load-btn" title="Load this request">
                            📂 Load
                        </button>
                        <button onclick="deleteSavedRequest(${
                          req.id
                        })" class="delete-saved-btn" title="Delete this request">
                            🗑️
                        </button>
                    </div>
                </div>
            `
              )
              .join("")}
        </div>
    `
    )
    .join("");
}

// Update folder filter buttons
async function updateFolderFilter() {
  const folders = await getAllFolders();
  const container = document.querySelector(".folder-filter");

  container.innerHTML = `
        <button class="filter-btn active" data-folder="all">All</button>
        ${folders
          .map(
            (folder) =>
              `<button class="filter-btn" data-folder="${folder}">${folder}</button>`
          )
          .join("")}
    `;

  // Add click handlers
  container.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      container
        .querySelectorAll(".filter-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const folder = btn.getAttribute("data-folder");
      const searchTerm = document.getElementById("searchSavedRequests").value;
      displaySavedRequests(folder, searchTerm);
    });
  });
}

// Filter saved requests by search term
function filterSavedRequests() {
  const searchTerm = document.getElementById("searchSavedRequests").value;
  const activeFilter = document.querySelector(".filter-btn.active");
  const folder = activeFilter
    ? activeFilter.getAttribute("data-folder")
    : "all";
  displaySavedRequests(folder, searchTerm);
}

// Load a saved request
async function loadSavedRequest(id) {
  try {
    const savedRequest = await getSavedRequestById(id);
    if (savedRequest) {
      loadRequestConfig(savedRequest.config);
      closeLoadModal();
      alert(`✅ Request "${savedRequest.name}" loaded successfully!`);
    }
  } catch (error) {
    alert("❌ Failed to load request: " + error);
  }
}

// Delete a saved request
async function deleteSavedRequest(id) {
  if (!confirm("Are you sure you want to delete this saved request?")) {
    return;
  }

  try {
    await deleteSavedRequestById(id);
    displaySavedRequests();
    updateFolderFilter();
  } catch (error) {
    alert("❌ Failed to delete request: " + error);
  }
}
