const $ = (selector) => document.querySelector(selector);

const configs = {
  Inventory: {
    singular: "Product",
    fields: [
      ["name", "Product Name", "text"],
      ["category", "Category", "text"],
      ["price", "Selling Price (₹)", "number"],
      ["cost", "Purchase Cost (₹)", "number"],
      ["stock", "Stock Quantity", "number"],
      ["lowStock", "Low Stock Alert At", "number"]
    ],
    columns: ["name", "category", "price", "cost", "stock", "lowStock"]
  },
  Customers: {
    singular: "Customer",
    fields: [
      ["name", "Full Name", "text"],
      ["phone", "Phone", "tel"],
      ["email", "Email", "email"],
      ["address", "Address", "text"]
    ],
    columns: ["name", "phone", "email", "address"]
  },
  Suppliers: {
    singular: "Supplier",
    fields: [
      ["name", "Supplier Name", "text"],
      ["phone", "Phone", "tel"],
      ["email", "Email", "email"],
      ["company", "Company", "text"]
    ],
    columns: ["name", "phone", "email", "company"]
  },
  Employees: {
    singular: "Employee",
    fields: [
      ["name", "Employee Name", "text"],
      ["role", "Job Role", "text"],
      ["phone", "Phone", "tel"],
      ["salary", "Monthly Salary (₹)", "number"]
    ],
    columns: ["name", "role", "phone", "salary"]
  },
  Expenses: {
    singular: "Expense",
    fields: [
      ["name", "Expense Description", "text"],
      ["category", "Category", "text"],
      ["amount", "Amount (₹)", "number"],
      ["date", "Date", "date"]
    ],
    columns: ["name", "category", "amount", "date"]
  }
};

const seed = {
  Inventory: [
    { id: 1, name: "Wireless Mouse", category: "Electronics", price: 599, cost: 350, stock: 42, lowStock: 10 },
    { id: 2, name: "Mechanical Keyboard", category: "Electronics", price: 1799, cost: 1200, stock: 8, lowStock: 10 },
    { id: 3, name: "USB-C Cable", category: "Accessories", price: 299, cost: 120, stock: 75, lowStock: 15 },
    { id: 4, name: "Laptop Stand", category: "Accessories", price: 899, cost: 550, stock: 5, lowStock: 8 },
    { id: 5, name: "Webcam HD", category: "Electronics", price: 1499, cost: 1000, stock: 18, lowStock: 5 }
  ],
  Customers: [
    { id: 6, name: "Aarav Sharma", phone: "9876543210", email: "aarav@example.com", address: "Gwalior" },
    { id: 7, name: "Priya Verma", phone: "9876501234", email: "priya@example.com", address: "Indore" }
  ],
  Suppliers: [
    { id: 8, name: "Tech Distributors", phone: "9811111111", email: "sales@tech.example", company: "Tech Distributors" },
    { id: 9, name: "Digital Wholesale", phone: "9822222222", email: "info@digital.example", company: "Digital Wholesale" }
  ],
  Employees: [
    { id: 10, name: "Rahul Singh", role: "Sales Manager", phone: "9833333333", salary: 28000 },
    { id: 11, name: "Neha Jain", role: "Inventory Executive", phone: "9844444444", salary: 22000 }
  ],
  Expenses: [
    { id: 12, name: "Office Rent", category: "Rent", amount: 12000, date: "2026-10-01" },
    { id: 13, name: "Internet Bill", category: "Utilities", amount: 1200, date: "2026-10-03" }
  ],
  Sales: [
    { id: 14, item: "Wireless Mouse", customer: "Aarav Sharma", qty: 2, total: 1198, date: "2026-10-04" },
    { id: 15, item: "USB-C Cable", customer: "Priya Verma", qty: 3, total: 897, date: "2026-10-05" }
  ],
  Purchases: [
    { id: 16, item: "Webcam HD", supplier: "Tech Distributors", qty: 5, total: 5000, date: "2026-10-02" }
  ]
};

let data;

try {
  data = JSON.parse(localStorage.getItem("bizcore-data")) || structuredClone(seed);
} catch {
  data = JSON.parse(JSON.stringify(seed));
}

let currentPage = "Dashboard";
let editingId = null;
let searchText = "";
let toastTimer;

const money = value => "₹" + Number(value || 0).toLocaleString("en-IN", {
  maximumFractionDigits: 2
});

const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[char]));

function save() {
  localStorage.setItem("bizcore-data", JSON.stringify(data));
}

function notify(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function totalOf(list, key) {
  return list.reduce((sum, item) => sum + Number(item[key] || 0), 0);
}

function newId() {
  return Math.max(0, ...Object.values(data).flat().map(item => Number(item.id) || 0)) + 1;
}

function go(page) {
  currentPage = page;
  searchText = "";
  editingId = null;

  document.querySelectorAll(".nav").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });

  $("#pageTitle").textContent = page;
  render();
}

function render() {
  if (currentPage === "Dashboard") return dashboard();
  if (currentPage === "Sales" || currentPage === "Purchases") return transactions(currentPage);
  if (currentPage === "Reports") return reports();

  const config = configs[currentPage];
  if (config) records(currentPage);
}

function dashboard() {
  const sales = totalOf(data.Sales, "total");
  const purchases = totalOf(data.Purchases, "total");
  const expenses = totalOf(data.Expenses, "amount");
  const stockValue = data.Inventory.reduce((sum, p) => sum + p.stock * p.cost, 0);
  const low = data.Inventory.filter(p => p.stock <= p.lowStock);

  $("#content").innerHTML = `
    <div class="stats">
      <div class="stat"><span class="symbol">💰</span><div class="label">Total Sales</div><h2>${money(sales)}</h2></div>
      <div class="stat"><span class="symbol">🛒</span><div class="label">Total Purchases</div><h2>${money(purchases)}</h2></div>
      <div class="stat"><span class="symbol">📦</span><div class="label">Products</div><h2>${data.Inventory.length}</h2></div>
      <div class="stat"><span class="symbol">⚠️</span><div class="label">Low Stock Items</div><h2>${low.length}</h2></div>
    </div>

    <div class="stats">
      <div class="stat"><div class="label">Customers</div><h2>${data.Customers.length}</h2></div>
      <div class="stat"><div class="label">Suppliers</div><h2>${data.Suppliers.length}</h2></div>
      <div class="stat"><div class="label">Employees</div><h2>${data.Employees.length}</h2></div>
      <div class="stat"><div class="label">Estimated Profit</div><h2>${money(sales - purchases - expenses)}</h2></div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h3>Low Stock Alerts</h3>
        <button class="btn btn-light" data-go="Inventory">Manage Inventory →</button>
      </div>
      ${low.length ? tableHTML(
        ["Product", "Category", "Available Stock", "Alert Level"],
        low.map(p => [
          escapeHTML(p.name),
          escapeHTML(p.category),
          `<span class="status low">${p.stock}</span>`,
          p.lowStock
        ])
      ) : `<div class="empty">All products have sufficient stock.</div>`}
    </div>

    <div class="panel">
      <div class="panel-head"><h3>Recent Sales</h3><button class="btn btn-light" data-go="Sales">View Sales →</button></div>
      ${tableHTML(["Date", "Product", "Customer", "Quantity", "Total"], data.Sales.slice(-5).reverse().map(s => [
        escapeHTML(s.date), escapeHTML(s.item), escapeHTML(s.customer), s.qty, money(s.total)
      ]))}
    </div>
  `;
}

function tableHTML(headers, rows) {
  return `<div class="table-wrap"><table>
    <thead><tr>${headers.map(h => `<th>${h}</th>`).join("")}</tr></thead>
    <tbody>${rows.length ? rows.map(row =>
      `<tr>${row.map(cell => `<td>${cell ?? ""}</td>`).join("")}</tr>`
    ).join("") : `<tr><td colspan="${headers.length}" class="empty">No records found.</td></tr>`}</tbody>
  </table></div>`;
}

function records(page) {
  const config = configs[page];
  const list = data[page];
  const filtered = list.filter(item =>
    config.columns.some(key => String(item[key] ?? "").toLowerCase().includes(searchText.toLowerCase()))
  );

  $("#content").innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>${page} Management</h3>
        <button class="btn btn-primary" id="addRecord">+ Add ${config.singular}</button>
      </div>
      <input id="searchBox" class="search" placeholder="Search ${page.toLowerCase()}..." value="${escapeHTML(searchText)}">
      <div style="height:18px"></div>
      ${tableHTML(
        [...config.columns.map(key => key === "lowStock" ? "Low Stock" : key.charAt(0).toUpperCase() + key.slice(1)), "Status", "Actions"],
        filtered.map(item => [
          ...config.columns.map(key => {
            if (["price", "cost", "salary", "amount"].includes(key)) return money(item[key]);
            if (key === "stock") return item.stock <= item.lowStock
              ? `<span class="status low">${item.stock} Low</span>`
              : `<span class="status">${item.stock} In Stock</span>`;
            return escapeHTML(item[key]);
          }),
          `<span class="status">Active</span>`,
          `<button class="btn btn-light btn-small" data-edit="${item.id}">Edit</button>
           <button class="btn btn-danger btn-small" data-delete="${item.id}">Delete</button>`
        ])
      )}
    </div>
    <div id="formArea"></div>
  `;

  $("#addRecord").onclick = () => showForm(page);
  $("#searchBox").oninput = event => {
    const cursor = event.target.selectionStart;
    searchText = event.target.value;
    records(page);
    $("#searchBox").focus();
    $("#searchBox").setSelectionRange(cursor, cursor);
  };

  $("#content").querySelectorAll("[data-edit]").forEach(button => {
    button.onclick = () => showForm(page, Number(button.dataset.edit));
  });

  $("#content").querySelectorAll("[data-delete]").forEach(button => {
    button.onclick = () => {
      if (!confirm("Are you sure you want to delete this record?")) return;
      data[page] = data[page].filter(item => item.id !== Number(button.dataset.delete));
      save();
      notify("Record deleted successfully.");
      records(page);
    };
  });
}

function showForm(page, id = null) {
  editingId = id;
  const config = configs[page];
  const item = data[page].find(record => record.id === id) || {};

  $("#formArea").innerHTML = `
    <div class="panel">
      <div class="panel-head"><h3>${id ? "Edit" : "Add"} ${config.singular}</h3></div>
      <form id="recordForm">
        <div class="form-grid">
          ${config.fields.map(([key, label, type]) => `
            <div class="field">
              <label for="field-${key}">${label}</label>
              <input id="field-${key}" name="${key}" type="${type}"
                value="${escapeHTML(item[key] ?? "")}"
                ${type === "number" ? 'min="0" step="any"' : ""}
                required>
            </div>
          `).join("")}
        </div>
        <div class="form-actions">
          <button class="btn btn-primary" type="submit">${id ? "Save Changes" : "Add Record"}</button>
          <button class="btn btn-light" type="button" id="cancelForm">Cancel</button>
        </div>
      </form>
    </div>
  `;

  $("#cancelForm").onclick = () => $("#formArea").innerHTML = "";

  $("#recordForm").onsubmit = event => {
    event.preventDefault();
    const form = new FormData(event.target);
    const record = { id: id || newId() };

    for (const [key, label, type] of config.fields) {
      const value = String(form.get(key) ?? "").trim();

      if (!value) {
        notify(`${label} is required.`);
        return;
      }

      if (type === "number" && (!Number.isFinite(Number(value)) || Number(value) < 0)) {
        notify(`${label} must be zero or greater.`);
        return;
      }

      record[key] = type === "number" ? Number(value) : value;
    }

    if (page === "Inventory" && (!record.name || record.price <= 0)) {
      notify("Enter a product name and a selling price above zero.");
      return;
    }

    if (id) {
      data[page] = data[page].map(old => old.id === id ? record : old);
    } else {
      data[page].push(record);
    }

    save();
    notify(`${config.singular} saved successfully.`);
    records(page);
  };
}

function transactions(page) {
  const isSale = page === "Sales";
  const list = data[page];
  const title = isSale ? "Record New Sale" : "Record New Purchase";

  $("#content").innerHTML = `
    <div class="panel">
      <div class="panel-head"><h3>${title}</h3></div>
      ${data.Inventory.length ? `
      <form id="transactionForm">
        <div class="form-grid">
          <div class="field">
            <label>Product</label>
            <select name="productId" id="productSelect" required>
              <option value="">Select product</option>
              ${data.Inventory.map(p => `<option value="${p.id}">${escapeHTML(p.name)} — ${isSale ? money(p.price) : money(p.cost)}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label>${isSale ? "Customer Name" : "Supplier Name"}</label>
            <input name="party" required placeholder="Enter name">
          </div>
          <div class="field">
            <label>Quantity</label>
            <input type="number" name="qty" id="qty" min="1" step="1" value="1" required>
          </div>
          <div class="field">
            <label>Unit Price (₹)</label>
            <input type="number" name="unitPrice" id="unitPrice" min="0.01" step="any" required>
          </div>
        </div>
        <div style="margin-top:18px">Invoice Total: <strong id="invoiceTotal">₹0</strong></div>
        <div class="form-actions">
          <button class="btn btn-primary" type="submit">✓ Confirm ${isSale ? "Sale" : "Purchase"}</button>
          <button class="btn btn-light" type="reset" id="resetTransaction">Reset</button>
        </div>
      </form>` : `<div class="empty">Add products to inventory before recording transactions.</div>`}
    </div>

    <div class="panel">
      <div class="panel-head"><h3>${page} History</h3><button class="btn btn-light" id="printHistory">Print Report</button></div>
      ${tableHTML(["Date", "Product", isSale ? "Customer" : "Supplier", "Quantity", "Total"], list.slice().reverse().map(t => [
        escapeHTML(t.date), escapeHTML(t.item), escapeHTML(isSale ? t.customer : t.supplier), t.qty, money(t.total)
      ]))}
    </div>
  `;

  const form = $("#transactionForm");
  if (!form) return;

  const productSelect = $("#productSelect");
  const qtyInput = $("#qty");
  const priceInput = $("#unitPrice");

  function updateTotal() {
    $("#invoiceTotal").textContent = money(Number(qtyInput.value || 0) * Number(priceInput.value || 0));
  }

  function setProductPrice() {
    const product = data.Inventory.find(p => p.id === Number(productSelect.value));
    if (!product) {
      priceInput.value = "";
      updateTotal();
      return;
    }

    priceInput.value = isSale ? product.price : product.cost;
    updateTotal();
  }

  productSelect.onchange = setProductPrice;
  qtyInput.oninput = updateTotal;
  priceInput.oninput = updateTotal;

  $("#resetTransaction").onclick = () => setTimeout(updateTotal, 0);

  form.onsubmit = event => {
    event.preventDefault();

    const product = data.Inventory.find(p => p.id === Number(productSelect.value));
    const qty = Number(qtyInput.value);
    const price = Number(priceInput.value);
    const party = form.elements.party.value.trim();

    if (!product || !party || !Number.isInteger(qty) || qty <= 0 || !Number.isFinite(price) || price <= 0) {
      notify("Please enter valid transaction details.");
      return;
    }

    if (isSale && qty > product.stock) {
      notify(`Insufficient stock. Available quantity: ${product.stock}`);
      return;
    }

    if (!confirm(`Confirm ${isSale ? "sale" : "purchase"} of ${qty} × ${product.name} for ${money(qty * price)}?`)) return;

    if (isSale) {
      product.stock -= qty;
    } else {
      product.stock += qty;
    }

    const transaction = {
      id: newId(),
      item: product.name,
      qty,
      total: qty * price,
      date: new Date().toISOString().slice(0, 10)
    };

    transaction[isSale ? "customer" : "supplier"] = party;
    data[page].push(transaction);

    save();
    notify(`${page} recorded successfully.`);
    transactions(page);
  };

  $("#printHistory").onclick = () => window.print();
}

function reports() {
  const sales = totalOf(data.Sales, "total");
  const purchases = totalOf(data.Purchases, "total");
  const expenses = totalOf(data.Expenses, "amount");
  const salaries = totalOf(data.Employees, "salary");
  const profit = sales - purchases - expenses - salaries;

  $("#content").innerHTML = `
    <div class="report-grid">
      <div class="panel"><div class="muted">Total Revenue</div><div class="report-number">${money(sales)}</div></div>
      <div class="panel"><div class="muted">Total Purchases</div><div class="report-number">${money(purchases)}</div></div>
      <div class="panel"><div class="muted">Operating Expenses</div><div class="report-number">${money(expenses)}</div></div>
      <div class="panel"><div class="muted">Monthly Employee Salaries</div><div class="report-number">${money(salaries)}</div></div>
      <div class="panel"><div class="muted">Estimated Profit / Loss</div><div class="report-number">${money(profit)}</div></div>
      <div class="panel"><div class="muted">Inventory Purchase Value</div><div class="report-number">${money(data.Inventory.reduce((sum, p) => sum + p.stock * p.cost, 0))}</div></div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>Business Summary</h3><button class="btn btn-primary" id="printReport">Print Report</button></div>
      ${tableHTML["Metric", "Value"], [
        ["Total products", data.Inventory.length],
        ["Low-stock products", data.Inventory.filter(p => p.stock <= p.lowStock).length],
        ["Registered customers", data.Customers.length],
        ["Registered suppliers", data.Suppliers.length],
        ["Employees", data.Employees.length],
        ["Recorded sales", data.Sales.length],
        ["Recorded purchases", data.Purchases.length]
      ].map(row => [escapeHTML(row[0]), row[1]])}
    </div>
  `;

  $("#printReport").onclick = () => window.print();
}

document.querySelectorAll(".nav").forEach(button => {
  button.addEventListener("click", () => go(button.dataset.page));
});

$("#content").addEventListener("click", event => {
  const target = event.target.closest("[data-go]");
  if (target) go(target.dataset.go);
});

render();