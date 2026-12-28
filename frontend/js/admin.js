const API_URL = "http://127.0.0.1:8000";

let editingProductId = null;
let editingProductAvailable = true;

const orderStatuses = [
    "pending",
    "confirmed",
    "preparing",
    "ready",
    "delivered",
    "cancelled"
];

document.addEventListener("DOMContentLoaded", () => {
    loadProducts();
    loadOrders();

    document
        .getElementById("product-form")
        .addEventListener("submit", saveProduct);

    document
        .getElementById("productModal")
        .addEventListener("hidden.bs.modal", resetProductForm);
});

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

async function loadProducts() {
    try {
        const response = await fetch(`${API_URL}/products/`);

        if (!response.ok) {
            throw new Error("Unable to load products");
        }

        const products = await response.json();
        const table = document.getElementById("admin-products");

        table.innerHTML = "";

        products.forEach((product) => {
            table.innerHTML += `
                <tr>
                    <td>${product.id}</td>
                    <td>${escapeHtml(product.name)}</td>
                    <td>${Number(product.price).toFixed(2)} zł</td>
                    <td>${escapeHtml(product.category)}</td>
                    <td>
                        <button class="btn btn-warning btn-sm"
                            onclick="editProduct(${product.id})">
                            Edit
                        </button>

                        <button class="btn btn-danger btn-sm"
                            onclick="deleteProduct(${product.id})">
                            Delete
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error(error);
    }
}

async function saveProduct(event) {
    event.preventDefault();

    const productData = {
        name: document.getElementById("product-name").value,
        description: document.getElementById("product-description").value,
        price: Number(document.getElementById("product-price").value),
        category: document.getElementById("product-category").value,
        image_url: document.getElementById("product-image").value,
        is_available: editingProductAvailable
    };

    const isEditing = editingProductId !== null;

    const url = isEditing
        ? `${API_URL}/products/${editingProductId}`
        : `${API_URL}/products/`;

    try {
        const response = await fetch(url, {
            method: isEditing ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(productData)
        });

        if (!response.ok) {
            throw new Error("Unable to save product");
        }

        bootstrap.Modal.getOrCreateInstance(
            document.getElementById("productModal")
        ).hide();

        await loadProducts();

        alert(
            isEditing
                ? "Product updated successfully!"
                : "Product added successfully!"
        );
    } catch (error) {
        console.error(error);
        alert("An error occurred while saving the product.");
    }
}

async function editProduct(productId) {
    try {
        const response = await fetch(
            `${API_URL}/products/${productId}`
        );

        if (!response.ok) {
            throw new Error("Unable to load product");
        }

        const product = await response.json();

        editingProductId = product.id;
        editingProductAvailable = product.is_available;

        document.getElementById("product-name").value = product.name;
        document.getElementById("product-description").value =
            product.description || "";
        document.getElementById("product-price").value = product.price;
        document.getElementById("product-category").value = product.category;
        document.getElementById("product-image").value =
            product.image_url || "";

        document.querySelector("#productModal .modal-title").textContent =
            "Edit Product";

        document.querySelector(
            "#product-form button[type='submit']"
        ).textContent = "Update Product";

        bootstrap.Modal.getOrCreateInstance(
            document.getElementById("productModal")
        ).show();
    } catch (error) {
        console.error(error);
        alert("Unable to edit this product.");
    }
}

function resetProductForm() {
    editingProductId = null;
    editingProductAvailable = true;

    document.getElementById("product-form").reset();

    document.querySelector("#productModal .modal-title").textContent =
        "Add Product";

    document.querySelector(
        "#product-form button[type='submit']"
    ).textContent = "Save Product";
}

async function deleteProduct(productId) {
    if (!confirm("Are you sure you want to delete this product?")) {
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/products/${productId}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Unable to delete product");
        }

        alert("Product deleted successfully!");

        await loadProducts();
    } catch (error) {
        console.error(error);
        alert("An error occurred while deleting the product.");
    }
}

async function loadOrders() {
    try {
        const response = await fetch(`${API_URL}/orders/`);

        if (!response.ok) {
            throw new Error("Unable to load orders");
        }

        const orders = await response.json();
        const table = document.getElementById("admin-orders");

        table.innerHTML = "";

        orders.forEach((order) => {
            const statusOptions = orderStatuses.map((status) => `
                <option
                    value="${status}"
                    ${order.status === status ? "selected" : ""}>
                    ${status}
                </option>
            `).join("");

            table.innerHTML += `
                <tr>
                    <td>${order.id}</td>
                    <td>${escapeHtml(order.customer_name)}</td>
                    <td>${Number(order.total_price).toFixed(2)} zł</td>
                    <td>
                        <select
                            id="status-${order.id}"
                            class="form-select form-select-sm">
                            ${statusOptions}
                        </select>
                    </td>
                    <td>
                        <button
                            class="btn btn-primary btn-sm"
                            onclick="updateOrderStatus(${order.id})">
                            Update Status
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error(error);
    }
}

async function updateOrderStatus(orderId) {
    const newStatus = document.getElementById(
        `status-${orderId}`
    ).value;

    try {
        const response = await fetch(
            `${API_URL}/orders/${orderId}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    status: newStatus
                })
            }
        );

        if (!response.ok) {
            throw new Error("Unable to update order status");
        }

        const updatedOrder = await response.json();

        alert(
            `Order #${updatedOrder.id} status updated to ${updatedOrder.status}!`
        );

        await loadOrders();
    } catch (error) {
        console.error(error);
        alert("An error occurred while updating the order status.");
    }
}