
const API_URL = "http://127.0.0.1:8000";

document.addEventListener("DOMContentLoaded", () => {
    loadProducts();
});

async function loadProducts() {
    const productsContainer = document.getElementById("products-container");
    const errorMessage = document.getElementById("error-message");

    if (!productsContainer) return;

    try {
        productsContainer.innerHTML = `
            <div class="col-12 text-center">
                <p>Loading our delicious food...</p>
            </div>
        `;

        const response = await fetch(`${API_URL}/products/`);

        if (!response.ok) {
            throw new Error("Unable to load products.");
        }

        const products = await response.json();

        productsContainer.innerHTML = "";

        const availableProducts = products.filter(
            product => product.is_available
        );

        if (availableProducts.length === 0) {
            productsContainer.innerHTML = `
                <div class="col-12 text-center">
                    <p>No products available at the moment.</p>
                </div>
            `;
            return;
        }

        availableProducts.forEach(product => {
            const productCard = document.createElement("div");
            productCard.className = "col-md-6 col-lg-4";

            const card = document.createElement("div");
            card.className = "product-card";

            const image = document.createElement("img");
            image.src = product.image_url ||
                "https://placehold.co/600x400?text=Urban+Bites";
            image.alt = product.name;
            image.className = "product-image";

            const body = document.createElement("div");
            body.className = "product-card-body";

            const category = document.createElement("span");
            category.className = "product-category";
            category.textContent = product.category;

            const name = document.createElement("h3");
            name.textContent = product.name;

            const description = document.createElement("p");
            description.textContent =
                product.description || "Freshly prepared for you.";

            const footer = document.createElement("div");
            footer.className =
                "d-flex justify-content-between align-items-center";

            const price = document.createElement("strong");
            price.textContent =
                `${Number(product.price).toFixed(2)} zł`;

            const button = document.createElement("button");
            button.className = "btn btn-orange";
            button.textContent = "Add to Cart";

            button.addEventListener("click", () => {
                addToCart(product);
            });

            footer.append(price, button);

            body.append(category, name, description, footer);
            card.append(image, body);
            productCard.appendChild(card);

            productsContainer.appendChild(productCard);
        });

    } catch (error) {
        console.error("Menu error:", error);

        productsContainer.innerHTML = "";

        if (errorMessage) {
            errorMessage.textContent =
                "Unable to load the menu. Please try again later.";
        } else {
            productsContainer.textContent =
                "Unable to load the menu. Please try again later.";
        }
    }
}
