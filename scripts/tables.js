// ==================== TABLE MANAGEMENT ====================

// Params table handling
function initializeParamsTable() {
  const addBtn = document.getElementById("addParamBtn");
  const tbody = document.getElementById("paramsBody");

  addBtn.addEventListener("click", () => {
    addTableRow(tbody, "param");
  });

  tbody.addEventListener("click", (e) => {
    if (e.target.classList.contains("delete-btn")) {
      deleteTableRow(e.target);
    }
  });
}

// Headers table handling
function initializeHeadersTable() {
  const addBtn = document.getElementById("addHeaderBtn");
  const tbody = document.getElementById("headersBody");

  addBtn.addEventListener("click", () => {
    addTableRow(tbody, "header");
  });

  tbody.addEventListener("click", (e) => {
    if (e.target.classList.contains("delete-btn")) {
      deleteTableRow(e.target);
    }
  });
}

// Form data table handling
function initializeFormDataTable() {
  const addBtn = document.getElementById("addFormDataBtn");
  const tbody = document.getElementById("formDataBody");

  addBtn.addEventListener("click", () => {
    addTableRow(tbody, "formdata");
  });

  tbody.addEventListener("click", (e) => {
    if (e.target.classList.contains("delete-btn")) {
      deleteTableRow(e.target);
    }
  });
}

// Add row to table
function addTableRow(tbody, type) {
  const row = document.createElement("tr");
  row.innerHTML = `
        <td><input type="checkbox" class="${type}-check" checked></td>
        <td><input type="text" class="${type}-key" placeholder="key"></td>
        <td><input type="text" class="${type}-value" placeholder="value"></td>
        <td><button class="delete-btn">✕</button></td>
    `;
  tbody.appendChild(row);
}

// Delete row from table
function deleteTableRow(btn) {
  const row = btn.closest("tr");
  const tbody = row.parentElement;
  if (tbody.children.length > 1) {
    row.remove();
  }
}

// Collect params from table
function collectTableData(checkClass, keyClass, valueClass) {
  const checks = document.querySelectorAll(`.${checkClass}`);
  const data = {};

  checks.forEach((check) => {
    if (check.checked) {
      const row = check.closest("tr");
      const key = row.querySelector(`.${keyClass}`).value.trim();
      const value = row.querySelector(`.${valueClass}`).value.trim();
      if (key) {
        data[key] = value;
      }
    }
  });

  return data;
}

// Load data into table
function loadTableData(tbodyId, type, data) {
  const tbody = document.getElementById(tbodyId);
  tbody.innerHTML = "";

  if (Object.keys(data).length === 0) {
    // Add one empty row
    addTableRow(tbody, type);
  } else {
    Object.entries(data).forEach(([key, value]) => {
      const row = document.createElement("tr");
      row.innerHTML = `
                <td><input type="checkbox" class="${type}-check" checked></td>
                <td><input type="text" class="${type}-key" placeholder="key" value="${key}"></td>
                <td><input type="text" class="${type}-value" placeholder="value" value="${value}"></td>
                <td><button class="delete-btn">✕</button></td>
            `;
      tbody.appendChild(row);
    });
  }
}
