// ==================== MAIN APPLICATION ====================

// Initialize on page load
document.addEventListener("DOMContentLoaded", async function () {
  // Initialize Theme (must be first for visual consistency)
  initializeTheme();

  // Initialize IndexedDB
  await initDB();

  // Initialize Proxy Mode
  if (window.ProxyMode) {
    window.ProxyMode.init();
  }

  // Initialize all modules
  initializeTabs();
  initializeResponseTabs();
  initializeBodyType();
  initializeAuthType();
  initializeParamsTable();
  initializeHeadersTable();
  initializeFormDataTable();
  initializeBodyEditor();
  initializeModals();
  initializeFloatingNotes();
  loadHistory();

  // Send button click handler
  document.getElementById("sendBtn").addEventListener("click", sendRequest);

  // Clear history button
  document
    .getElementById("clearHistoryBtn")
    .addEventListener("click", clearHistory);

  // Copy response button
  document
    .getElementById("copyResponseBtn")
    .addEventListener("click", copyResponse);

  // Response format change
  document
    .getElementById("responseFormat")
    .addEventListener("change", formatResponse);

  // Body editor buttons
  document
    .getElementById("formatJsonBtn")
    .addEventListener("click", formatBodyJson);
  document
    .getElementById("minifyJsonBtn")
    .addEventListener("click", minifyBodyJson);
  document.getElementById("clearBodyBtn").addEventListener("click", clearBody);

  // Save and Load buttons
  document
    .getElementById("saveRequestBtn")
    .addEventListener("click", openSaveModal);
  document
    .getElementById("loadRequestBtn")
    .addEventListener("click", openLoadModal);

  // Toggle view buttons for response
  document
    .getElementById("toggleViewBodyBtn")
    .addEventListener("click", () =>
      toggleResponseView("responseBodyContainer")
    );

  // Add click listeners to response containers for expand/collapse
  const containers = [
    "responseBodyContainer",
    "responseHeadersContainer",
    "responseCookiesContainer",
  ];
  containers.forEach((containerId) => {
    const container = document.getElementById(containerId);
    // Double-click to toggle expand/collapse
    container.addEventListener("dblclick", () => {
      toggleResponseView(containerId);
    });
  });
});
