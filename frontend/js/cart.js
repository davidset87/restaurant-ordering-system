
const CART_KEY = "urbanBitesCart";

function getCart() {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Add product to cart
function addToCart(product) {
    const cart = getCart();

    const existingProduct = cart.find(
        item => item.id === product.id
    );

    if (existingProduct) {
        existingProduct.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            image_url: product.image_url,
            quantity: 1
        });
    }

    saveCart(cart);

    alert(`${product.name} added to your cart!`);

    renderCart();
}

// Increase quantity
function increaseQuantity(productId) {
    const cart = getCart();

    const product = cart.find(item => item.id === productId);

    if (product) {
        product.quantity += 1;
        saveCart(cart);
        renderCart();
    }
}

// Decrease quantity
function decreaseQuantity(productId) {
    const cart = getCart();

    const product = cart.find(item => item.id === productId);

    if (product) {
        product.quantity -= 1;

        if (product.quantity <= 0) {
            removeFromCart(productId);
            return;
        }

        saveCart(cart);
        renderCart();
    }
}

// Remove product
function removeFromCart(productId) {
    const cart = getCart().filter(
        item => item.id !== productId
    );

    saveCart(cart);
    renderCart();
}

// Calculate total
function calculateTotal() {
    return getCart().reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );
}

// Render cart
function renderCart() {
    const cartContainer = document.getElementById("cart-items");
    const totalElement = document.getElementById("cart-total");

    if (!cartContainer || !totalElement) return;

    const cart = getCart();

    cartContainer.innerHTML = "";

    if (cart.length === 0) {
        const message = document.createElement("p");
        message.className = "text-center text-secondary";
        message.textContent = "Your cart is empty.";

        cartContainer.appendChild(message);
    }

    cart.forEach(item => {
        const row = document.createElement("div");
        row.className = "cart-item";

        const details = document.createElement("div");

        const name = document.createElement("h5");
        name.textContent = item.name;

        const price = document.createElement("p");
        price.textContent = `${item.price.toFixed(2)} zł each`;

        details.append(name, price);

        const quantity = document.createElement("div");
        quantity.className = "quantity-controls";

        const decrease = document.createElement("button");
        decrease.className = "btn btn-outline-secondary";
        decrease.textContent = "-";
        decrease.addEventListener("click", () => {
            decreaseQuantity(item.id);
        });

        const quantityValue = document.createElement("span");
        quantityValue.textContent = item.quantity;

        const increase = document.createElement("button");
        increase.className = "btn btn-outline-secondary";
        increase.textContent = "+";
        increase.addEventListener("click", () => {
            increaseQuantity(item.id);
        });

        quantity.append(decrease, quantityValue, increase);

        const subtotal = document.createElement("strong");
        subtotal.textContent =
            `${(item.price * item.quantity).toFixed(2)} zł`;

        const remove = document.createElement("button");
        remove.className = "btn btn-sm btn-danger";
        remove.textContent = "Remove";
        remove.addEventListener("click", () => {
            removeFromCart(item.id);
        });

        row.append(details, quantity, subtotal, remove);

        cartContainer.appendChild(row);
    });

    totalElement.textContent =
        `${calculateTotal().toFixed(2)} zł`;
}

document.addEventListener("DOMContentLoaded", renderCart);
