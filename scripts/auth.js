// ==================== AUTHENTICATION ====================

// Auth type handling
function initializeAuthType() {
  const authTypeRadios = document.querySelectorAll('input[name="authType"]');
  const authSections = document.querySelectorAll(".auth-section");

  authTypeRadios.forEach((radio) => {
    radio.addEventListener("change", (e) => {
      authSections.forEach((section) => (section.style.display = "none"));

      const value = e.target.value;
      if (value === "bearer") {
        document.getElementById("bearerAuth").style.display = "block";
      } else if (value === "basic") {
        document.getElementById("basicAuth").style.display = "block";
      } else if (value === "apikey") {
        document.getElementById("apiKeyAuth").style.display = "block";
      }
    });
  });
}
