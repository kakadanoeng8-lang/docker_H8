const API_URL = '/api/products';
const form = document.getElementById('productForm');
const productList = document.getElementById('productList');
const submitButton = form.querySelector('button');

let editingId = null;

function escapeHtml(value) {
    return String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

async function loadProducts() {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Could not load products');
    const products = await response.json();

    productList.innerHTML = products.map(product => {
        const name = escapeHtml(product.name);
        const image = product.image ? escapeHtml(product.image) : '';

        return `
            <tr>
                <td>${product.id}</td>
                <td>
                    ${image
                        ? `<img src="${image}" alt="${name}" onerror="this.outerHTML='No image'">`
                        : 'No image'}
                </td>
                <td>${name}</td>
                <td>$${Number(product.price).toFixed(2)}</td>
                <td>${escapeHtml(product.quantity)}</td>
                <td>
                    <button type="button" class="edit-btn" onclick="editProduct(${product.id})">Edit</button>
                    <button type="button" class="delete-btn" onclick="deleteProduct(${product.id})">Delete</button>
                </td>
            </tr>
        `;
    }).join('');
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const product = {
        name: document.getElementById('name').value.trim(),
        price: Number(document.getElementById('price').value),
        quantity: Number(document.getElementById('quantity').value) || 0,
        image: document.getElementById('image').value.trim()
    };

    if (!product.name || !Number.isFinite(product.price)) {
        alert('Please enter a product name and valid price');
        return;
    }

    const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
            method: editingId ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(product)
        }
    );

    if (!response.ok) {
        alert('Could not save product');
        return;
    }

    form.reset();
    editingId = null;
    submitButton.textContent = 'Add Product';
    submitButton.className = 'add-btn';
    await loadProducts();
});

async function editProduct(id) {
    const response = await fetch(API_URL);
    const products = await response.json();
    const product = products.find(item => item.id === id);
    if (!product) return;

    editingId = id;
    document.getElementById('name').value = product.name;
    document.getElementById('price').value = product.price;
    document.getElementById('quantity').value = product.quantity;
    document.getElementById('image').value = product.image || '';
    submitButton.textContent = 'Update Product';
    submitButton.className = 'edit-btn';
}

async function deleteProduct(id) {
    if (!confirm('Delete this product?')) return;

    const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (!response.ok) {
        alert('Could not delete product');
        return;
    }
    await loadProducts();
}

loadProducts().catch(error => {
    productList.innerHTML = `<tr><td colspan="6">${escapeHtml(error.message)}</td></tr>`;
});