// URL của Google Apps Script Web App (Người dùng cần thay thế URL này)
const API_URL = 'https://script.google.com/macros/s/AKfycbwmoAynQZLuwiwi8uhLG_fGAV34JCQUL2UpzfOL10S56Es7LXYLp0it-anPixAxiDhw/exec';

const productForm = document.getElementById('productForm');
const productNameInput = document.getElementById('productName');
const productPriceInput = document.getElementById('productPrice');
const productList = document.getElementById('productList');
const submitBtn = document.getElementById('submitBtn');
const loadingDiv = document.getElementById('loading');

let products = [];
let isEditing = false;
let currentEditId = null;

// Format tiền tệ
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN').format(amount);
};

// Hiển thị loading
const showLoading = (show) => {
    if (show) {
        loadingDiv.classList.remove('d-none');
        productList.classList.add('d-none');
    } else {
        loadingDiv.classList.add('d-none');
        productList.classList.remove('d-none');
    }
};

// Lấy danh sách sản phẩm từ Google Sheet
const fetchProducts = async () => {
    if (API_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
        console.warn('Chưa cấu hình API URL');
        // Dữ liệu mẫu nếu chưa có API
        products = [
            { id: 1, name: 'Bàn phím cơ', price: 1200000 },
            { id: 2, name: 'Máy tính bàn', price: 15000000 },
            { id: 3, name: 'Laptop cơ bản', price: 22000000 }
        ];
        renderProducts();
        return;
    }

    showLoading(true);
    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        if (data.status === 'success') {
            products = data.data;
            renderProducts();
        } else {
            alert('Lỗi khi tải dữ liệu: ' + data.message);
        }
    } catch (error) {
        console.error('Error fetching products:', error);
        alert('Không thể kết nối đến Google Sheet.');
    } finally {
        showLoading(false);
    }
};

// Render danh sách sản phẩm ra bảng
const renderProducts = () => {
    productList.innerHTML = '';
    products.forEach((product, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td>${formatCurrency(product.price)}</td>
            <td>
                <button class="btn btn-warning btn-sm me-2" onclick="editProduct(${product.id})">Sửa</button>
                <button class="btn btn-danger btn-sm" onclick="deleteProduct(${product.id})">Xóa</button>
            </td>
        `;
        productList.appendChild(row);
    });
};

// Xử lý submit form (Thêm hoặc Sửa)
productForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = productNameInput.value;
    const price = productPriceInput.value;

    if (API_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
        alert('Vui lòng cấu hình Google Apps Script URL trong file script.js để lưu dữ liệu.');
        return;
    }

    const action = isEditing ? 'update' : 'add';
    const payload = {
        action: action,
        id: currentEditId,
        name: name,
        price: price
    };

    // Disable button khi đang xử lý
    submitBtn.disabled = true;
    submitBtn.textContent = 'Đang xử lý...';

    try {
        // Google Apps Script Web App thường yêu cầu POST request với content-type text/plain hoặc application/json (nhưng cần xử lý CORS)
        // Cách đơn giản nhất là dùng no-cors hoặc fetch thông thường nếu script được publish đúng cách.
        // Tuy nhiên, để đơn giản cho bài tập này, ta dùng fetch POST gửi JSON string.
        
        const response = await fetch(API_URL, {
            method: 'POST',
            body: JSON.stringify(payload)
        });
        
        const result = await response.json();
        
        if (result.status === 'success') {
            alert(isEditing ? 'Cập nhật thành công!' : 'Thêm mới thành công!');
            resetForm();
            fetchProducts(); // Tải lại danh sách
        } else {
            alert('Có lỗi xảy ra: ' + result.message);
        }
    } catch (error) {
        console.error('Error submitting form:', error);
        alert('Lỗi kết nối đến server.');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = isEditing ? 'Cập nhật Sản phẩm' : 'Thêm Sản phẩm';
    }
});

// Chuẩn bị form để sửa
window.editProduct = (id) => {
    const product = products.find(p => p.id == id);
    if (product) {
        productNameInput.value = product.name;
        productPriceInput.value = product.price;
        isEditing = true;
        currentEditId = id;
        submitBtn.textContent = 'Cập nhật Sản phẩm';
        submitBtn.classList.remove('btn-info');
        submitBtn.classList.add('btn-warning');
    }
};

// Xóa sản phẩm
window.deleteProduct = async (id) => {
    if (confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) {
        if (API_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
            alert('Vui lòng cấu hình Google Apps Script URL.');
            return;
        }

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                body: JSON.stringify({ action: 'delete', id: id })
            });
            const result = await response.json();
            if (result.status === 'success') {
                alert('Xóa thành công!');
                fetchProducts();
            } else {
                alert('Lỗi khi xóa: ' + result.message);
            }
        } catch (error) {
            console.error('Error deleting product:', error);
            alert('Lỗi kết nối.');
        }
    }
};

// Reset form về trạng thái thêm mới
const resetForm = () => {
    productForm.reset();
    isEditing = false;
    currentEditId = null;
    submitBtn.textContent = 'Thêm Sản phẩm';
    submitBtn.classList.remove('btn-warning');
    submitBtn.classList.add('btn-info');
};

// Khởi chạy ban đầu
fetchProducts();
