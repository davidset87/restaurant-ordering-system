const CHECKOUT_API_URL = "http://127.0.0.1:8000";
const LAST_ORDER_KEY = "urbanBitesLastOrder";

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("checkout-form");
    const itemsContainer = document.getElementById("checkout-items");
    const totalElement = document.getElementById("checkout-total");
    const message = document.getElementById("checkout-message");
    const button = document.getElementById("confirm-order-button");

    const cart = getCart();

    function showMessage(text, type) {
        message.textContent = text;
        message.className = `alert alert-${type} mb-3`;
    }

    function showConfirmation(order) {
        form.innerHTML = `
            <div class="text-center py-4">
                <h2 class="fw-bold">Thank you!</h2>

                <p class="text-secondary">
                    Your order has been placed successfully.
                </p>

                <div class="alert alert-success">
                    <p class="mb-2">
                        Order number: <strong>#${order.id}</strong>
                    </p>

                    <p class="mb-2">
                        Total: <strong>${Number(order.total_price).toFixed(2)} zł</strong>
                    </p>

                    <p class="mb-0">
                        Status: <strong>${order.status}</strong>
                    </p>
                </div>

                <a href="menu.html"
                   id="back-to-menu"
                   class="btn btn-orange mt-3">
                    Back to Menu
                </a>
            </div>
        `;

        document.getElementById("back-to-menu")
            .addEventListener("click", () => {
                sessionStorage.removeItem(LAST_ORDER_KEY);
            });
    }

    function renderSummary() {
        itemsContainer.innerHTML = "";

        if (cart.length === 0) {
            itemsContainer.textContent = "Your cart is empty.";
            button.disabled = true;
            return;
        }

        cart.forEach(item => {
            const row = document.createElement("div");
            row.className = "d-flex justify-content-between mb-2";

            const name = document.createElement("span");
            name.textContent = `${item.name} × ${item.quantity}`;

            const price = document.createElement("span");
            price.textContent =
                `${(item.price * item.quantity).toFixed(2)} zł`;

            row.append(name, price);
            itemsContainer.appendChild(row);
        });

        totalElement.textContent =
            `${calculateTotal().toFixed(2)} zł`;
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (cart.length === 0) {
            showMessage("Your cart is empty.", "warning");
            return;
        }

        const orderData = {
            customer_name: document
                .getElementById("customer-name").value.trim(),
            customer_email: document
                .getElementById("customer-email").value.trim(),
            items: cart.map(item => ({
                product_id: item.id,
                quantity: item.quantity
            }))
        };

        if (!orderData.customer_name) {
            showMessage("Please enter your full name.", "warning");
            return;
        }

        button.disabled = true;
        button.textContent = "Processing...";
        message.textContent = "";
        message.className = "mb-3";

        try {
            const response = await fetch(
                `${CHECKOUT_API_URL}/orders/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(orderData)
                }
            );

            if (!response.ok) {
                const error = await response.json().catch(() => null);

                throw new Error(
                    typeof error?.detail === "string"
                        ? error.detail
                        : "Unable to place your order."
                );
            }

            const order = await response.json();

            sessionStorage.setItem(
                LAST_ORDER_KEY,
                JSON.stringify(order)
            );

            saveCart([]);

            showConfirmation(order);

        } catch (error) {
            showMessage(error.message, "danger");
            button.disabled = false;
            button.textContent = "Confirm Order";
        }
    });

    const lastOrder = sessionStorage.getItem(LAST_ORDER_KEY);

    if (cart.length === 0 && lastOrder) {
        showConfirmation(JSON.parse(lastOrder));
    } else {
        sessionStorage.removeItem(LAST_ORDER_KEY);
        renderSummary();
    }
});