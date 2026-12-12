const defaultData = {
    projects: [
        { id: 1, name: "Skyline Residency Tower A", client: "Anand Developers", budget: 4500000, deadline: "2027-06-30", status: "In Progress", progress: 65 },
        { id: 2, name: "Green Valley Commercial Complex", client: "Patel Infra", budget: 8200000, deadline: "2027-11-15", status: "In Progress", progress: 30 }
    ],
    labour: [
        { id: 101, name: "Rameshbhai Parmar", role: "Mason (Mistri)", wage: 900, attendance: "Present" },
        { id: 102, name: "Suresh Makwana", role: "Helper (Majdoor)", wage: 550, attendance: "Present" },
        { id: 103, name: "Maheshbhai Solanki", role: "Carpenter", wage: 850, attendance: "Half Day" },
        { id: 104, name: "Dinesh Rathod", role: "Helper (Majdoor)", wage: 550, attendance: "Absent" }
    ],
    materials: [
        { id: 201, name: "Ultratech OPC 53 Cement", unit: "Bags", qty: 180, min: 50, price: 390 },
        { id: 202, name: "TMT Steel Bars (12mm)", unit: "Tons", qty: 3, min: 5, price: 54000 },
        { id: 203, name: "River Sand (Reti)", unit: "Brass", qty: 14, min: 5, price: 4200 },
        { id: 204, name: "Red Clay Bricks", unit: "Nos", qty: 800, min: 1500, price: 8 }
    ],
    expenses: [
        { id: 301, date: "2026-12-10", project: "Skyline Residency Tower A", category: "Material Purchase", desc: "200 Bags Cement - Ambica Traders", amount: 78000 },
        { id: 302, date: "2026-12-11", project: "Green Valley Commercial Complex", category: "Machinery & Rent", desc: "JCB Excavation 2 Days Rent", amount: 16000 }
    ],
    reports: [
        { id: 401, date: "2026-12-11", project: "Skyline Residency Tower A", task: "2nd Floor Column Reinforcement & Shuttering Completed", engineer: "Er. Nikhil Shah", weather: "Clear / Sunny" },
        { id: 402, date: "2026-12-12", project: "Green Valley Commercial Complex", task: "Foundation PCC Bed Pouring Finished", engineer: "Er. Chirag Patel", weather: "Clear / Sunny" }
    ]
};

let appData = JSON.parse(localStorage.getItem("buildProERPData")) || JSON.parse(JSON.stringify(defaultData));

function saveData() {
    localStorage.setItem("buildProERPData", JSON.stringify(appData));
    renderCurrentPage();
}

function resetDemoData() {
    if (confirm("Kya aap saara data reset karke default demo data wapas lana chahte hain?")) {
        appData = JSON.parse(JSON.stringify(defaultData));
        saveData();
    }
}

function formatINR(num) {
    return "₹" + Number(num).toLocaleString("en-IN");
}

function deleteItem(collection, id) {
    appData[collection] = appData[collection].filter(item => item.id !== id);
    saveData();
}

// --- 1. DASHBOARD PAGE ---
function renderDashboard() {
    const kpiProj = document.getElementById("kpi-projects");
    if (!kpiProj) return;

    kpiProj.innerText = appData.projects.length;
    document.getElementById("kpi-labour").innerText = appData.labour.filter(l => l.attendance !== "Absent").length;
    document.getElementById("kpi-stock-alert").innerText = appData.materials.filter(m => m.qty <= m.min).length;

    const totalExp = appData.expenses.reduce((sum, item) => sum + item.amount, 0);
    document.getElementById("kpi-expenses").innerText = formatINR(totalExp);

    const dashProj = document.getElementById("dash-project-list");
    dashProj.innerHTML = appData.projects.length
        ? appData.projects.map(p => `
            <div class="progress-item">
                <div class="progress-header">
                    <strong>${p.name}</strong>
                    <span>${p.progress}%</span>
                </div>
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill" style="width:${p.progress}%"></div>
                </div>
            </div>
        `).join("")
        : "<p class='empty-msg'>No projects added yet.</p>";

    const dashExp = document.getElementById("dash-expense-list");
    dashExp.innerHTML = appData.expenses.length
        ? appData.expenses.slice(-5).reverse().map(ex => `
            <tr>
                <td><span class="status-pill pill-amber">${ex.category}</span></td>
                <td>${ex.desc}</td>
                <td><strong>${formatINR(ex.amount)}</strong></td>
            </tr>
        `).join("")
        : "<tr><td colspan='3' class='empty-msg'>No expenses recorded yet.</td></tr>";
}

// --- 2. PROJECTS PAGE ---
function renderProjects() {
    const tbody = document.getElementById("project-table-body");
    if (!tbody) return;

    tbody.innerHTML = appData.projects.map(p => {
        const pillClass = p.status === "Completed" ? "pill-green" : "pill-amber";
        return `
            <tr>
                <td><strong>${p.name}</strong></td>
                <td>${p.client}</td>
                <td>${formatINR(p.budget)}</td>
                <td>${p.deadline}</td>
                <td><span class="status-pill ${pillClass}">${p.status}</span></td>
                <td>
                    ${p.progress}%
                    <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${p.progress}%"></div></div>
                </td>
                <td>
                    <button class="action-btn btn-use" onclick="bumpProgress(${p.id}, 10)">+10%</button>
                    <button class="action-btn btn-del" onclick="deleteItem('projects', ${p.id})">Delete</button>
                </td>
            </tr>
        `;
    }).join("");
}

function bumpProgress(id, delta) {
    const proj = appData.projects.find(p => p.id === id);
    if (!proj) return;
    proj.progress = Math.min(100, Math.max(0, proj.progress + delta));
    if (proj.progress === 100) proj.status = "Completed";
    saveData();
}

const projectForm = document.getElementById("project-form");
if (projectForm) {
    projectForm.addEventListener("submit", function(e) {
        e.preventDefault();
        appData.projects.push({
            id: Date.now(),
            name: document.getElementById("proj-name").value,
            client: document.getElementById("proj-client").value,
            budget: Number(document.getElementById("proj-budget").value),
            deadline: document.getElementById("proj-deadline").value,
            status: document.getElementById("proj-status").value,
            progress: Number(document.getElementById("proj-progress").value)
        });
        this.reset();
        saveData();
    });
}

// --- 3. LABOUR PAGE ---
function renderLabour() {
    const tbody = document.getElementById("labour-table-body");
    if (!tbody) return;

    let totalDailyWage = 0;
    tbody.innerHTML = appData.labour.map(l => {
        let payable = 0;
        let pillClass = "pill-red";
        if (l.attendance === "Present") { payable = l.wage; pillClass = "pill-green"; }
        else if (l.attendance === "Half Day") { payable = l.wage / 2; pillClass = "pill-amber"; }
        totalDailyWage += payable;

        return `
            <tr>
                <td><strong>${l.name}</strong></td>
                <td>${l.role}</td>
                <td>${formatINR(l.wage)}</td>
                <td><span class="status-pill ${pillClass}">${l.attendance}</span></td>
                <td><strong>${formatINR(payable)}</strong></td>
                <td><button class="action-btn btn-use" onclick="cycleAttendance(${l.id})">Change Status</button></td>
                <td><button class="action-btn btn-del" onclick="deleteItem('labour', ${l.id})">Remove</button></td>
            </tr>
        `;
    }).join("");

    document.getElementById("total-daily-wage").innerText = formatINR(totalDailyWage);
}

function cycleAttendance(id) {
    const worker = appData.labour.find(l => l.id === id);
    if (!worker) return;
    const states = ["Present", "Half Day", "Absent"];
    worker.attendance = states[(states.indexOf(worker.attendance) + 1) % states.length];
    saveData();
}

const labourForm = document.getElementById("labour-form");
if (labourForm) {
    labourForm.addEventListener("submit", function(e) {
        e.preventDefault();
        appData.labour.push({
            id: Date.now(),
            name: document.getElementById("lab-name").value,
            role: document.getElementById("lab-role").value,
            wage: Number(document.getElementById("lab-wage").value),
            attendance: document.getElementById("lab-attendance").value
        });
        this.reset();
        saveData();
    });
}

// --- 4. MATERIAL STOCK PAGE ---
function renderMaterials() {
    const tbody = document.getElementById("material-table-body");
    if (!tbody) return;

    let totalValue = 0;
    tbody.innerHTML = appData.materials.map(m => {
        const val = m.qty * m.price;
        totalValue += val;
        const isLow = m.qty <= m.min;
        const statusBadge = isLow
            ? `<span class="status-pill pill-red">Low Stock (Min: ${m.min})</span>`
            : `<span class="status-pill pill-green">In Stock</span>`;

        return `
            <tr>
                <td><strong>${m.name}</strong></td>
                <td><strong>${m.qty}</strong></td>
                <td>${m.unit}</td>
                <td>${formatINR(m.price)}</td>
                <td>${formatINR(val)}</td>
                <td>${statusBadge}</td>
                <td>
                    <button class="action-btn btn-use" onclick="adjustStock(${m.id}, 1)">+1</button>
                    <button class="action-btn btn-use" onclick="adjustStock(${m.id}, -1)">-1</button>
                </td>
                <td><button class="action-btn btn-del" onclick="deleteItem('materials', ${m.id})">Delete</button></td>
            </tr>
        `;
    }).join("");

    document.getElementById("total-stock-value").innerText = formatINR(totalValue);
}

function adjustStock(id, delta) {
    const item = appData.materials.find(m => m.id === id);
    if (!item) return;
    item.qty = Math.max(0, item.qty + delta);
    saveData();
}

const materialForm = document.getElementById("material-form");
if (materialForm) {
    materialForm.addEventListener("submit", function(e) {
        e.preventDefault();
        appData.materials.push({
            id: Date.now(),
            name: document.getElementById("mat-name").value,
            unit: document.getElementById("mat-unit").value,
            qty: Number(document.getElementById("mat-qty").value),
            min: Number(document.getElementById("mat-min").value),
            price: Number(document.getElementById("mat-price").value)
        });
        this.reset();
        saveData();
    });
}

// --- 5. EXPENSES PAGE ---
function populateProjectDropdown(selectId) {
    const select = document.getElementById(selectId);
    if (!select) return;
    select.innerHTML = appData.projects.length
        ? appData.projects.map(p => `<option value="${p.name}">${p.name}</option>`).join("")
        : `<option value="General Site">General Site</option>`;
}

function renderExpenses() {
    const tbody = document.getElementById("expense-table-body");
    if (!tbody) return;

    populateProjectDropdown("exp-project");
    let total = 0;

    tbody.innerHTML = appData.expenses.map(ex => {
        total += ex.amount;
        return `
            <tr>
                <td>${ex.date}</td>
                <td>${ex.project}</td>
                <td><span class="status-pill pill-amber">${ex.category}</span></td>
                <td>${ex.desc}</td>
                <td><strong>${formatINR(ex.amount)}</strong></td>
                <td><button class="action-btn btn-del" onclick="deleteItem('expenses', ${ex.id})">Delete</button></td>
            </tr>
        `;
    }).join("");

    document.getElementById("total-expense-sum").innerText = formatINR(total);
}

const expenseForm = document.getElementById("expense-form");
if (expenseForm) {
    expenseForm.addEventListener("submit", function(e) {
        e.preventDefault();
        appData.expenses.push({
            id: Date.now(),
            date: document.getElementById("exp-date").value,
            project: document.getElementById("exp-project").value,
            category: document.getElementById("exp-category").value,
            desc: document.getElementById("exp-desc").value,
            amount: Number(document.getElementById("exp-amount").value)
        });
        this.reset();
        saveData();
    });
}

// --- 6. PROGRESS REPORTS PAGE ---
function renderReports() {
    const container = document.getElementById("report-cards-container");
    if (!container) return;

    populateProjectDropdown("rep-project");

    container.innerHTML = appData.reports.length
        ? appData.reports.map(r => `
            <div class="report-item">
                <h4>${r.project}</h4>
                <p>${r.task}</p>
                <div class="report-meta">
                    <span>👨‍🔧 ${r.engineer}</span>
                    <span>🌤️ ${r.weather}</span>
                    <span>📅 ${r.date}</span>
                </div>
                <button class="action-btn btn-del" style="margin-top:10px" onclick="deleteItem('reports', ${r.id})">Remove</button>
            </div>
        `).join("")
        : "<p class='empty-msg'>No progress reports submitted yet.</p>";
}

const reportForm = document.getElementById("report-form");
if (reportForm) {
    reportForm.addEventListener("submit", function(e) {
        e.preventDefault();
        appData.reports.push({
            id: Date.now(),
            date: document.getElementById("rep-date").value,
            project: document.getElementById("rep-project").value,
            task: document.getElementById("rep-task").value,
            engineer: document.getElementById("rep-engineer").value,
            weather: document.getElementById("rep-weather").value
        });
        this.reset();
        saveData();
    });
}

function renderCurrentPage() {
    renderDashboard();
    renderProjects();
    renderLabour();
    renderMaterials();
    renderExpenses();
    renderReports();
}

renderCurrentPage();