// =======================
// จัดการ cart และ orderHistory
// ให้รีเฟรชยังอยู่ แต่ปิดแท็บแล้วล้าง
// =======================
if (!sessionStorage.getItem("tabActive")) {
    localStorage.removeItem("orderHistory");
    localStorage.removeItem("cart");
}
sessionStorage.setItem("tabActive", "true");
window.addEventListener("beforeunload", () => {
    sessionStorage.removeItem("tabActive");
    localStorage.removeItem("orderHistory");
    localStorage.removeItem("cart");
});

let cart = [];
if (localStorage.getItem("cart")) {
    cart = JSON.parse(localStorage.getItem("cart"));
}

function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
}

function changeQuantity(amount) {
    const quantityEl = document.getElementById("quantity");
    if (!quantityEl) return;
    let current = parseInt(quantityEl.innerText);
    let newQty = current + amount;
    if (newQty < 1) newQty = 1;
    quantityEl.innerText = newQty;
}

// เพิ่มลงตะกร้า สำหรับเครื่องดื่มหรืออาหาร
function addToCartFromModal(drinkName) {
    if (!drinkName) return;

    const roast = document.getElementById("roastOption")?.value || "";
    const ice = document.getElementById("iceOption")?.value || "";
    const sweet = document.getElementById("sweetOption")?.value || "";
    let milk = document.getElementById("milkOption")?.value || "";
    const doubleShot = parseInt(document.getElementById("doubleShot")?.value) || 0;
    const quantity = parseInt(document.getElementById("quantity")?.innerText) || 1;

    const note = document.getElementById("customOption")?.value || ""; 

    let basePrice = 0;
    switch (drinkName.toLowerCase()) {
        case "latte": basePrice = 75; break;
        case "cappuccino": basePrice = 80; break;
        case "espresso": basePrice = 60; break;
        case "matcha": basePrice = 60; break;
        case "mocha": basePrice = 85; break;
        case "caramel macchiato": basePrice = 70; break;
        case "americano": basePrice = 60; break;
        case "โกโก้": case "ชาเขียว": case "ชาดำ": case "ชาเย็น": basePrice = 50; break;
        case "affogato": basePrice = 105; milk = "ไอศกรีมวานิลลา"; break
        case "croissant": basePrice = 55; break;
        case "sandwich": basePrice = 45; break;
        case "french toast": basePrice = 65; break;
        case "cookie": basePrice = 20; break;
        default: basePrice = 0; break;
    }


    // ราคาเพิ่ม milk + doubleShot
    const milkPrice = milk ? 10 : 0;
    const finalPrice = (basePrice + milkPrice + doubleShot * 20) * quantity;

    const item = {
        name: drinkName,
        roast,
        ice,
        sweet,
        milk,
        doubleShot: doubleShot > 0 ? "Double Shot" : "",
        quantity,
        price: finalPrice,
        note,
        date: new Date().toLocaleDateString("th-TH", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        })
    };

    cart.push(item);
    saveCart();
    updateCartUI();
    closeModal("option");
    alert(`${drinkName} ถูกเพิ่มลงตะกร้าแล้ว`);

    const floatingBtn = document.getElementById("floatingCheckoutBtn");
    if (floatingBtn) floatingBtn.classList.remove("hidden");
}

function updateCartUI() {
    const cartList = document.getElementById("cart-list");
    const cartTotal = document.getElementById("cart-total");
    if (!cartList || !cartTotal) return;

    cartList.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
        cartList.innerHTML = "<li>ตะกร้าว่าง</li>";
    } else {
        cart.forEach(item => {
            let detail = `${item.roast}, ${item.ice}, ${item.sweet}`;
            if (item.milk) detail += `, ${item.milk}`;
            if (item.doubleShot) detail += `, ${item.doubleShot}`;

            const li = document.createElement("li");
            li.textContent = `${item.name} (${detail}) x${item.quantity} = ฿${item.price}`;
            cartList.appendChild(li);
            total += item.price || 0;
        });
    }
    cartTotal.textContent = total;
}

function openOptionModal(drink) {
    const optionTitle = document.getElementById("option-title");
    if (optionTitle) optionTitle.innerText = drink;

    const quantityEl = document.getElementById("quantity");
    if (quantityEl) quantityEl.innerText = "1";

    ["milk-wrapper", "doubleShot-wrapper", "roast-wrapper", "ice-wrapper", "sweet-wrapper"].forEach(id => {
        document.getElementById(id)?.classList.add("hidden");
    });

    if (["latte", "cappuccino", "caramel macchiato", "matcha", "มัทฉะ(ชาเขียว)", "mocha"].includes(drink.toLowerCase())) {
        document.getElementById("milk-wrapper")?.classList.remove("hidden");
        document.getElementById("ice-wrapper")?.classList.remove("hidden");
        document.getElementById("sweet-wrapper")?.classList.remove("hidden");
    }

    if (["ชาไทย", "ชาเขียว", "ชาดำ", "ชาเย็น", "โกโก้"].includes(drink)) {
        document.getElementById("ice-wrapper")?.classList.remove("hidden");
        document.getElementById("sweet-wrapper")?.classList.remove("hidden");
        document.getElementById("milk-wrapper")?.classList.add("hidden");
    }

    if (drink.toLowerCase() === "americano") {
        document.getElementById("roast-wrapper")?.classList.remove("hidden");
        document.getElementById("ice-wrapper")?.classList.remove("hidden");
        document.getElementById("sweet-wrapper")?.classList.remove("hidden");
    }

    if (["espresso", "เอสเปรสโซ่"].includes(drink.toLowerCase())) {
        document.getElementById("doubleShot-wrapper")?.classList.remove("hidden");
        document.getElementById("ice-wrapper")?.classList.remove("hidden");
        document.getElementById("sweet-wrapper")?.classList.remove("hidden");
    }

    document.getElementById("option-modal")?.classList.remove("hidden");
}

function openCheckoutFromFloating() {
    updateCheckoutUI();
    document.getElementById("checkout-modal")?.classList.remove("hidden");
}

function updateCheckoutUI() {
    const checkoutList = document.getElementById("checkout-list");
    const checkoutTotal = document.getElementById("checkout-total");
    if (!checkoutList || !checkoutTotal) return;

    checkoutList.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
        checkoutList.innerHTML = "<li>ตะกร้าว่าง</li>";
    } else {
        cart.forEach(item => {
            let detail = `${item.roast}, ${item.ice}, ${item.sweet}`;
            if (item.milk) detail += `, ${item.milk}`;
            if (item.doubleShot) detail += `, ${item.doubleShot}`;

            const li = document.createElement("li");
            li.innerHTML = `${item.name} (${detail}) x${item.quantity} = ฿${item.price}`;
            if(item.note) {
                li.innerHTML += `<br><small>หมายเหตุ: ${item.note}</small>`; 
            }
            checkoutList.appendChild(li);
            total += item.price || 0;
        });
    }
    checkoutTotal.textContent = total;
}


function confirmCheckout() {
    let orderHistory = JSON.parse(localStorage.getItem("orderHistory")) || [];
    orderHistory = orderHistory.concat(cart);
    localStorage.setItem("orderHistory", JSON.stringify(orderHistory));

    cart = [];
    saveCart();
    updateCartUI();
    closeModal("checkout");

    document.getElementById("thankyou-modal")?.classList.remove("hidden");

    const floatingBtn = document.getElementById("floatingCheckoutBtn");
    if (floatingBtn) floatingBtn.classList.add("hidden");
}

function closeModal(type) {
    document.getElementById(`${type}-modal`)?.classList.add("hidden");
    updateCartUI();
}


document.getElementById("addtocartBtn")?.addEventListener("click", openCart);

function openCart() {
    const cartList = document.getElementById("cart-list");
    cartList.innerHTML = "";

    let orderHistory = JSON.parse(localStorage.getItem("orderHistory")) || [];

    if (orderHistory.length === 0) {
        cartList.innerHTML = "<li>ยังไม่มีประวัติการสั่งซื้อ</li>";
    } else {
        let grouped = {};
        orderHistory.forEach(item => {
            const date = item.date || new Date().toLocaleDateString("th-TH", { day: "2-digit", month: "2-digit", year: "numeric" });
            if (!grouped[date]) grouped[date] = [];
            grouped[date].push(item);
        });

        for (let date in grouped) {
            const li = document.createElement("li");
            li.innerHTML = `<strong>วันที่ ${date}</strong>`;
            cartList.appendChild(li);

            grouped[date].forEach(order => {
                const itemEl = document.createElement("li");
                itemEl.textContent = `- ${order.name} x${order.quantity} = ฿${order.price || 0}`;
                cartList.appendChild(itemEl);
            });
        }
    }

    document.getElementById("cart-modal").classList.remove("hidden");
}


document.addEventListener("DOMContentLoaded", function () {
    const slides = document.querySelectorAll('#slides .slide');
    let currentSlide = 0;
    slides.forEach((slide, i) => {
        slide.style.opacity = i === 0 ? "1" : "0";
        slide.style.transition = "opacity 1s ease-in-out";
        slide.style.position = "absolute";
        slide.style.top = "0"; slide.style.left = "0";
        slide.style.width = "100%"; slide.style.height = "100%";
        slide.style.zIndex = "1";
    });
    function nextSlide() {
        slides[currentSlide].style.opacity = "0";
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].style.opacity = "1";
    }
    setInterval(nextSlide, 3000);

    let startX = 0, endX = 0;
    const header = document.getElementById('heroHeader');
    if (header) {
        header.addEventListener('touchstart', e => startX = e.touches[0].clientX);
        header.addEventListener('touchend', e => {
            endX = e.changedTouches[0].clientX;
            if (startX - endX > 50) nextSlide();
            else if (endX - startX > 50) {
                slides[currentSlide].style.opacity = "0";
                currentSlide = (currentSlide - 1 + slides.length) % slides.length;
                slides[currentSlide].style.opacity = "1";
            }
        });
    }

    // Floating checkout button
    const floatingBtn = document.getElementById("floatingCheckoutBtn");
    if (floatingBtn) {
        floatingBtn.style.position = "fixed";
        floatingBtn.style.bottom = "20px";
        floatingBtn.style.right = "20px";
        floatingBtn.style.zIndex = "10001";
    }

    ["option-modal", "checkout-modal", "cart-modal", "thankyou-modal"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.zIndex = "10000";
    });

    // Mobile menu
    const menuBtn = document.getElementById("menuBtn");
    const mobileMenu = document.getElementById("mobileMenu");
    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener("click", () => { mobileMenu.classList.toggle("hidden"); });
        const mobileLinks = mobileMenu.querySelectorAll("a,button");
        mobileLinks.forEach(link => { link.addEventListener("click", () => { mobileMenu.classList.add("hidden"); }); });
    }

    const searchInput = document.querySelector('input[placeholder="Search"]');
    const menuCards = document.querySelectorAll("#menuSection .bg-white,#teaSection .bg-white,#breakfastSection .bg-white");
    if (searchInput) {
        searchInput.addEventListener("input", () => {
            const searchText = searchInput.value.toLowerCase();
            menuCards.forEach(card => {
                const titleEl = card.querySelector("h3");
                if (!titleEl) return;
                const title = titleEl.innerText.toLowerCase();
                card.style.display = title.includes(searchText) ? "flex" : "none";
            });
        });

    }
});


function toggleDropdown(id) {
    document.querySelectorAll("ul[id$='Menu']").forEach(menu => {
        if (menu.id === id) menu.classList.toggle("hidden");
        else menu.classList.add("hidden");
    });
}
window.addEventListener("click", function (e) {
    document.querySelectorAll("ul[id$='Menu']").forEach(menu => {
        if (!menu.parentElement.contains(e.target)) menu.classList.add("hidden");
    });
});
