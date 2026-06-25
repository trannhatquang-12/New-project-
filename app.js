// --- 1. MOCK DATA & STATE ---
let products = [
    { id: 1, code: 'SP001', category: 'Laptop', name: 'MacBook Pro M2 14-inch', price: 45000000, quantity: 15, image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=100&q=80' },
    { id: 2, code: 'SP002', category: 'Điện thoại', name: 'iPhone 15 Pro Max 256GB', price: 29990000, quantity: 0, image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=100&q=80' },
    { id: 3, code: 'SP003', category: 'Phụ kiện', name: 'Tai nghe AirPods Pro 2', price: 5990000, quantity: 42, image: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=100&q=80' },
    { id: 4, code: 'SP004', category: 'Phụ kiện', name: 'Chuột Logitech MX Master 3S', price: 2490000, quantity: 8, image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=100&q=80' },
    { id: 5, code: 'SP005', category: 'Laptop', name: 'Dell XPS 15 9530', price: 52000000, quantity: 5, image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=100&q=80' },
    { id: 6, code: 'SP006', category: 'Điện thoại', name: 'Samsung Galaxy S24 Ultra', price: 31990000, quantity: 20, image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=100&q=80' },
    { id: 7, code: 'SP007', category: 'Phụ kiện', name: 'Bàn phím cơ Keychron Q1', price: 3990000, quantity: 12, image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=100&q=80' },
];

let currentPage = 1;
const itemsPerPage = 5;
let currentSort = { column: 'code', direction: 'asc' };
let charts = {};

// --- 2. DOM ELEMENTS ---
// Navigation & Theme
const navItems = document.querySelectorAll('.nav-item');
const pageSections = document.querySelectorAll('.page-section');
const mainPageTitle = document.getElementById('mainPageTitle');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const themeIcon = document.getElementById('themeIcon');
const menuToggleBtn = document.getElementById('menuToggleBtn');
const sidebar = document.getElementById('sidebar');
const closeSidebarBtn = document.getElementById('closeSidebarBtn');

// Dashboard Stats
const totalProductsCount = document.getElementById('totalProductsCount');
const totalInventoryValue = document.getElementById('totalInventoryValue');
const lowStockProducts = document.getElementById('lowStockProducts');

// Table Controls
const productTableBody = document.getElementById('productTableBody');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const categoryFilter = document.getElementById('categoryFilter');
const emptyState = document.getElementById('emptyState');
const sortableHeaders = document.querySelectorAll('th.sortable');

// Pagination
const prevPageBtn = document.getElementById('prevPageBtn');
const nextPageBtn = document.getElementById('nextPageBtn');
const pageNumbersContainer = document.getElementById('pageNumbers');
const paginationInfo = document.getElementById('paginationInfo');

// Modal Form
const addBtn = document.getElementById('addBtn');
const productModal = document.getElementById('productModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelBtn = document.getElementById('cancelBtn');
const productForm = document.getElementById('productForm');
const modalTitle = document.getElementById('modalTitle');
const editProductId = document.getElementById('editProductId');
const productCodeInput = document.getElementById('productCode');
const productNameInput = document.getElementById('productName');
const productCategoryInput = document.getElementById('productCategory');
const productPriceInput = document.getElementById('productPrice');
const productQuantityInput = document.getElementById('productQuantity');
const productImageInput = document.getElementById('productImage');

// --- 3. INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    setupNavigation();
    setupSidebar();
    renderTable();
    updateDashboardStats();
    initCharts();
});

// --- 4. THEME & UI LOGIC ---
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);

        // Update charts colors if needed
        if (charts.category) charts.category.update();
        if (charts.flow) charts.flow.update();
    });
}

function updateThemeIcon(theme) {
    themeIcon.className = theme === 'light' ? 'ri-moon-line' : 'ri-sun-line';
}

function setupNavigation() {
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();

            // Check if feature is implemented
            const targetId = item.getAttribute('data-target');
            if (!targetId) {
                showToast('Tính năng đang được phát triển', 'info');
                return;
            }

            // Remove active classes
            navItems.forEach(nav => nav.classList.remove('active'));
            pageSections.forEach(page => page.classList.remove('active'));

            // Add active to clicked
            item.classList.add('active');
            const targetId = item.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
            mainPageTitle.textContent = item.querySelector('span').textContent;

            // Close sidebar on mobile
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('open');
            }

            // Refresh charts if Overview is clicked
            if (targetId === 'page-overview') {
                updateDashboardStats();
                updateChartsData();
            }
        });
    });
}

function setupSidebar() {
    menuToggleBtn.addEventListener('click', () => {
        sidebar.classList.add('open');
    });

    closeSidebarBtn.addEventListener('click', () => {
        sidebar.classList.remove('open');
    });
}

// --- 5. TOAST NOTIFICATIONS ---
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: 'ri-checkbox-circle-fill',
        error: 'ri-close-circle-fill',
        info: 'ri-information-fill'
    };

    const titles = {
        success: 'Thành công',
        error: 'Lỗi',
        info: 'Thông báo'
    };

    toast.innerHTML = `
        <div class="toast-icon"><i class="${icons[type]}"></i></div>
        <div class="toast-content">
            <h4>${titles[type]}</h4>
            <p>${message}</p>
        </div>
    `;

    container.appendChild(toast);

    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);

    // Remove after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// --- 6. UTILITIES ---
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
};

// --- 7. TABLE & DATA LOGIC ---
function getFilteredAndSortedProducts() {
    const searchTerm = searchInput.value.toLowerCase();
    const filterStatus = statusFilter.value;
    const filterCategory = categoryFilter.value;

    // Filter
    let result = products.filter(product => {
        const matchesSearch = product.code.toLowerCase().includes(searchTerm) ||
            product.name.toLowerCase().includes(searchTerm);

        let matchesStatus = true;
        if (filterStatus === 'in_stock') matchesStatus = product.quantity > 0;
        else if (filterStatus === 'out_of_stock') matchesStatus = product.quantity === 0;

        let matchesCategory = filterCategory === 'all' ? true : product.category === filterCategory;

        return matchesSearch && matchesStatus && matchesCategory;
    });

    // Sort
    result.sort((a, b) => {
        let valA = a[currentSort.column];
        let valB = b[currentSort.column];

        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();

        if (valA < valB) return currentSort.direction === 'asc' ? -1 : 1;
        if (valA > valB) return currentSort.direction === 'asc' ? 1 : -1;
        return 0;
    });

    return result;
}

function renderTable() {
    const filteredProducts = getFilteredAndSortedProducts();

    // Pagination logic
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    if (currentPage > totalPages) currentPage = totalPages || 1;

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, filteredProducts.length);
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

    // Render Body
    productTableBody.innerHTML = '';

    if (paginatedProducts.length === 0) {
        emptyState.style.display = 'block';
        document.querySelector('.table-responsive').style.display = 'none';
        document.querySelector('.pagination').style.display = 'none';
    } else {
        emptyState.style.display = 'none';
        document.querySelector('.table-responsive').style.display = 'block';
        document.querySelector('.pagination').style.display = 'flex';

        paginatedProducts.forEach(product => {
            const inStock = product.quantity > 0;
            const statusClass = inStock ? (product.quantity <= 10 ? 'badge-warning' : 'badge-success') : 'badge-danger';
            const statusText = inStock ? (product.quantity <= 10 ? 'Sắp hết' : 'Còn hàng') : 'Hết hàng';

            // Fallback image if empty
            const imgUrl = product.image || 'https://via.placeholder.com/40?text=No+Img';

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="font-medium">${product.code}</td>
                <td>
                    <div class="product-info-cell">
                        <img src="${imgUrl}" alt="${product.name}" class="product-img">
                        <span class="product-name">${product.name}</span>
                    </div>
                </td>
                <td><span class="badge badge-info">${product.category}</span></td>
                <td class="price-text">${formatCurrency(product.price)}</td>
                <td>${product.quantity}</td>
                <td>
                    <span class="badge ${statusClass}">
                        <span class="badge-dot"></span>${statusText}
                    </span>
                </td>
                <td>
                    <button class="btn-icon" onclick="editProduct(${product.id})" title="Sửa">
                        <i class="ri-edit-line"></i>
                    </button>
                    <button class="btn-icon delete" onclick="deleteProduct(${product.id})" title="Xóa">
                        <i class="ri-delete-bin-line"></i>
                    </button>
                </td>
            `;
            productTableBody.appendChild(tr);
        });
    }

    renderPagination(filteredProducts.length, startIndex, endIndex, totalPages);
}

// Event Listeners for Table Controls
searchInput.addEventListener('input', () => { currentPage = 1; renderTable(); });
statusFilter.addEventListener('change', () => { currentPage = 1; renderTable(); });
categoryFilter.addEventListener('change', () => { currentPage = 1; renderTable(); });

// Sorting Logic
sortableHeaders.forEach(header => {
    header.addEventListener('click', () => {
        const column = header.getAttribute('data-sort');
        if (currentSort.column === column) {
            currentSort.direction = currentSort.direction === 'asc' ? 'desc' : 'asc';
        } else {
            currentSort.column = column;
            currentSort.direction = 'asc';
        }

        // Update Icons
        sortableHeaders.forEach(th => {
            th.querySelector('i').className = 'ri-arrow-up-down-line';
        });
        const icon = header.querySelector('i');
        icon.className = currentSort.direction === 'asc' ? 'ri-arrow-up-line' : 'ri-arrow-down-line';

        renderTable();
    });
});

// Pagination Render
function renderPagination(totalItems, start, end, totalPages) {
    paginationInfo.textContent = `Hiển thị ${totalItems > 0 ? start + 1 : 0}-${end} của ${totalItems} sản phẩm`;

    prevPageBtn.disabled = currentPage === 1;
    nextPageBtn.disabled = currentPage === totalPages || totalPages === 0;

    pageNumbersContainer.innerHTML = '';
    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement('button');
        btn.className = `btn-page ${i === currentPage ? 'active' : ''}`;
        btn.textContent = i;
        btn.onclick = () => {
            currentPage = i;
            renderTable();
        };
        pageNumbersContainer.appendChild(btn);
    }
}

prevPageBtn.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderTable(); } });
nextPageBtn.addEventListener('click', () => { currentPage++; renderTable(); });

// --- 8. DASHBOARD CHARTS & STATS ---
function updateDashboardStats() {
    const total = products.length;
    const value = products.reduce((sum, p) => sum + (p.price * p.quantity), 0);
    const lowStock = products.filter(p => p.quantity > 0 && p.quantity <= 10).length;

    totalProductsCount.textContent = total;
    totalInventoryValue.textContent = formatCurrency(value);
    lowStockProducts.textContent = lowStock;
}

function initCharts() {
    // Determine text color based on theme
    const getTextColor = () => document.documentElement.getAttribute('data-theme') === 'dark' ? '#9ca3af' : '#6b7280';

    // Category Chart (Doughnut)
    const ctxCat = document.getElementById('categoryChart').getContext('2d');
    charts.category = new Chart(ctxCat, {
        type: 'doughnut',
        data: getCategoryChartData(),
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { color: getTextColor() } }
            },
            cutout: '70%'
        }
    });

    // Flow Chart (Bar)
    const ctxFlow = document.getElementById('flowChart').getContext('2d');
    charts.flow = new Chart(ctxFlow, {
        type: 'bar',
        data: {
            labels: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'],
            datasets: [
                { label: 'Nhập kho', data: [65, 59, 80, 81, 56, 55], backgroundColor: '#4f46e5', borderRadius: 4 },
                { label: 'Xuất kho', data: [28, 48, 40, 19, 86, 27], backgroundColor: '#10b981', borderRadius: 4 }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(107, 114, 128, 0.1)' }, ticks: { color: getTextColor() } },
                x: { grid: { display: false }, ticks: { color: getTextColor() } }
            },
            plugins: {
                legend: { position: 'top', labels: { color: getTextColor() } }
            }
        }
    });
}

function getCategoryChartData() {
    const categories = [...new Set(products.map(p => p.category))];
    const data = categories.map(cat => products.filter(p => p.category === cat).length);

    return {
        labels: categories,
        datasets: [{
            data: data,
            backgroundColor: ['#4f46e5', '#10b981', '#f59e0b', '#3b82f6', '#ec4899'],
            borderWidth: 0
        }]
    };
}

function updateChartsData() {
    if (charts.category) {
        charts.category.data = getCategoryChartData();
        charts.category.options.plugins.legend.labels.color = document.documentElement.getAttribute('data-theme') === 'dark' ? '#9ca3af' : '#6b7280';
        charts.category.update();
    }
    if (charts.flow) {
        charts.flow.options.scales.x.ticks.color = document.documentElement.getAttribute('data-theme') === 'dark' ? '#9ca3af' : '#6b7280';
        charts.flow.options.scales.y.ticks.color = document.documentElement.getAttribute('data-theme') === 'dark' ? '#9ca3af' : '#6b7280';
        charts.flow.options.plugins.legend.labels.color = document.documentElement.getAttribute('data-theme') === 'dark' ? '#9ca3af' : '#6b7280';
        charts.flow.update();
    }
}

// --- 9. MODAL & CRUD LOGIC ---
function openModal(isEdit = false) {
    modalTitle.textContent = isEdit ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới';
    productModal.classList.add('active');
    if (!isEdit) productCodeInput.focus();
}

function closeModal() {
    productModal.classList.remove('active');
    setTimeout(() => {
        productForm.reset();
        editProductId.value = '';
    }, 300);
}

addBtn.addEventListener('click', () => openModal(false));
closeModalBtn.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);
productModal.addEventListener('click', (e) => { if (e.target === productModal) closeModal(); });

// Handle Submit
productForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const id = editProductId.value;
    const code = productCodeInput.value.trim();
    const name = productNameInput.value.trim();
    const category = productCategoryInput.value;
    const price = parseInt(productPriceInput.value, 10);
    const quantity = parseInt(productQuantityInput.value, 10);
    const image = productImageInput.value.trim();

    if (id) {
        const index = products.findIndex(p => p.id == id);
        if (index !== -1) {
            products[index] = { ...products[index], code, name, category, price, quantity, image };
            showToast('Cập nhật sản phẩm thành công!', 'success');
        }
    } else {
        const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
        products.push({ id: newId, code, name, category, price, quantity, image });
        showToast('Thêm sản phẩm mới thành công!', 'success');
    }

    closeModal();
    renderTable();
    updateDashboardStats();
    updateChartsData();
});

// Edit
window.editProduct = function (id) {
    const product = products.find(p => p.id === id);
    if (product) {
        editProductId.value = product.id;
        productCodeInput.value = product.code;
        productNameInput.value = product.name;
        productCategoryInput.value = product.category;
        productPriceInput.value = product.price;
        productQuantityInput.value = product.quantity;
        productImageInput.value = product.image;
        openModal(true);
    }
}

// Delete
window.deleteProduct = function (id) {
    if (confirm('Bạn có chắc chắn muốn xóa sản phẩm này không?')) {
        products = products.filter(p => p.id !== id);
        showToast('Đã xóa sản phẩm.', 'info');
        renderTable();
        updateDashboardStats();
        updateChartsData();

        // Handle pagination edge case when deleting last item on a page
        const maxPage = Math.ceil(products.length / itemsPerPage);
        if (currentPage > maxPage) {
            currentPage = maxPage || 1;
            renderTable();
        }
    }
}

// Mock Export File
document.getElementById('exportBtn').addEventListener('click', () => {
    showToast('Đang xuất dữ liệu ra file Excel...', 'info');
    setTimeout(() => {
        showToast('Xuất file thành công!', 'success');
    }, 1500);
});
