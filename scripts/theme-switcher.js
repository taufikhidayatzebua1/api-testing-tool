// ==================== THEME SWITCHER ====================

/**
 * Theme Management
 * Handles switching between light and dark themes
 */

// Initialize theme on page load
function initializeTheme() {
  // Get saved theme from localStorage or default to 'light'
  const savedTheme = localStorage.getItem("theme") || "light";
  applyTheme(savedTheme);

  // Setup theme toggle button click handler
  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }
}

/**
 * Toggle between light and dark theme
 */
function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const newTheme = currentTheme === "light" ? "dark" : "light";
  applyTheme(newTheme);
}

/**
 * Apply theme to the document
 * @param {string} theme - 'light' or 'dark'
 */
function applyTheme(theme) {
  // Set data-theme attribute on html element
  document.documentElement.setAttribute("data-theme", theme);

  // Save to localStorage
  localStorage.setItem("theme", theme);

  // Update toggle button icon
  updateThemeIcon(theme);

  // Log theme change
  console.log(`Theme changed to: ${theme}`);
}

/**
 * Update theme toggle icon
 * @param {string} theme - Current theme
 */
function updateThemeIcon(theme) {
  const themeIcon = document.querySelector(".theme-icon");
  if (themeIcon) {
    if (theme === "light") {
      themeIcon.textContent = "☀️"; // Sun icon for light mode
    } else {
      themeIcon.textContent = "🌙"; // Moon icon for dark mode
    }
  }
}

/**
 * Get current theme
 * @returns {string} Current theme ('light' or 'dark')
 */
function getCurrentTheme() {
  return document.documentElement.getAttribute("data-theme") || "light";
}

/**
 * Check if dark mode is active
 * @returns {boolean} True if dark mode is active
 */
function isDarkMode() {
  return getCurrentTheme() === "dark";
}
