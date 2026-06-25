// Initial Data (Mock Data)
let products = [
    { id: 1, code: 'SP001', name: 'MacBook Pro M2 14-inch', quantity: 15 },
    { id: 2, code: 'SP002', name: 'iPhone 14 Pro Max 256GB', quantity: 0 },
    { id: 3, code: 'SP003', name: 'Tai nghe AirPods Pro 2', quantity: 42 },
    { id: 4, code: 'SP004', name: 'Chuột Logitech MX Master 3S', quantity: 8 },
    { id: 5, code: 'SP005', name: 'Màn hình Dell UltraSharp 27"', quantity: 0 },
];

// DOM Elements
const productTableBody = document.getElementById('productTableBody');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const addBtn = document.getElementById('addBtn');
const productModal = document.getElementById('productModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelBtn = document.getElementById('cancelBtn');
const productForm = document.getElementById('productForm');
const modalTitle = document.getElementById('modalTitle');
const emptyState = document.getElementById('emptyState');

// Stats Elements
const totalProductsEl = document.getElementById('totalProducts');
const inStockProductsEl = document.getElementById('inStockProducts');
const outOfStockProductsEl = document.getElementById('outOfStockProducts');

// Form Inputs
const editProductId = document.getElementById('editProductId');
const productCodeInput = document.getElementById('productCode');
const productNameInput = document.getElementById('productName');
const productQuantityInput = document.getElementById('productQuantity');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderTable();
    updateStats();
});

// Render Table
function renderTable() {
    const searchTerm = searchInput.value.toLowerCase();
    const filterStatus = statusFilter.value;
    
    // Filter logic
    const filteredProducts = products.filter(product => {
        const matchesSearch = product.code.toLowerCase().includes(searchTerm) || 
                              product.name.toLowerCase().includes(searchTerm);
        
        let matchesStatus = true;
        if (filterStatus === 'in_stock') {
            matchesStatus = product.quantity > 0;
        } else if (filterStatus === 'out_of_stock') {
            matchesStatus = product.quantity === 0;
        }
        
        return matchesSearch && matchesStatus;
    });

    // Clear current table
    productTableBody.innerHTML = '';
    
    if (filteredProducts.length === 0) {
        emptyState.style.display = 'block';
    } else {
        emptyState.style.display = 'none';
        
        // Populate table
        filteredProducts.forEach(product => {
            const inStock = product.quantity > 0;
            const statusClass = inStock ? 'badge-success' : 'badge-danger';
            const statusText = inStock ? 'Còn hàng' : 'Hết hàng';
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="font-medium">${product.code}</td>
                <td>
                    <div class="font-medium">${product.name}</div>
                </td>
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
}

// Update Statistics
function updateStats() {
    const total = products.length;
    const inStock = products.filter(p => p.quantity > 0).length;
    const outOfStock = products.filter(p => p.quantity === 0).length;
    
    // Animate numbers (simple implementation)
    totalProductsEl.textContent = total;
    inStockProductsEl.textContent = inStock;
    outOfStockProductsEl.textContent = outOfStock;
}

// Event Listeners for Search & Filter
searchInput.addEventListener('input', renderTable);
statusFilter.addEventListener('change', renderTable);

// Modal Functions
function openModal(isEdit = false) {
    modalTitle.textContent = isEdit ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới';
    productModal.classList.add('active');
    if(!isEdit) productCodeInput.focus();
}

function closeModal() {
    productModal.classList.remove('active');
    setTimeout(() => {
        productForm.reset();
        editProductId.value = '';
    }, 300); // Wait for transition
}

addBtn.addEventListener('click', () => {
    openModal(false);
});

closeModalBtn.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);

// Close modal on outside click
productModal.addEventListener('click', (e) => {
    if (e.target === productModal) {
        closeModal();
    }
});

// Handle Form Submit (Add/Edit)
productForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const id = editProductId.value;
    const code = productCodeInput.value.trim();
    const name = productNameInput.value.trim();
    const quantity = parseInt(productQuantityInput.value, 10);
    
    if (id) {
        // Edit existing
        const index = products.findIndex(p => p.id == id);
        if (index !== -1) {
            products[index] = { ...products[index], code, name, quantity };
        }
    } else {
        // Add new
        const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
        products.push({
            id: newId,
            code,
            name,
            quantity
        });
    }
    
    closeModal();
    renderTable();
    updateStats();
});

// Edit Product
window.editProduct = function(id) {
    const product = products.find(p => p.id === id);
    if (product) {
        editProductId.value = product.id;
        productCodeInput.value = product.code;
        productNameInput.value = product.name;
        productQuantityInput.value = product.quantity;
        openModal(true);
    }
}

// Delete Product
window.deleteProduct = function(id) {
    if (confirm('Bạn có chắc chắn muốn xóa sản phẩm này không?')) {
        products = products.filter(p => p.id !== id);
        renderTable();
        updateStats();
    }
}
