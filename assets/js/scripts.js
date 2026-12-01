// =====================================================
// script.js - جاوااسکریپت همه صفحات رستوران ریشه
// هر بخش فقط وقتی اجرا می‌شود که المنت‌های همان صفحه وجود داشته باشند
// =====================================================


// ---------- توابع کمکی (در همه صفحات استفاده می‌شوند) ----------

var toastTimer = null;

// نمایش پیام شناور پایین صفحه
function showToast(message) {
    var box = document.getElementById('toast-box');
    var text = document.getElementById('toast-text');
    if (box == null) {
        return;
    }
    text.textContent = message;
    box.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
        box.classList.remove('show');
    }, 3200);
}

// تبدیل عدد به عدد فارسی با جداکننده هزارگان
function toFa(number) {
    return Number(number).toLocaleString('fa-IR');
}

// فقط دکمه انتخاب‌شده کلاس is-active داشته باشد
function setActive(buttons, activeButton) {
    for (var i = 0; i < buttons.length; i++) {
        buttons[i].classList.remove('is-active');
    }
    activeButton.classList.add('is-active');
}


// ---------- سبد خرید (کشوی کناری) ----------
// آیتم‌های سبد خودشان داخل HTML هستند و قیمت و تعداد را از data-attribute می‌خوانیم

function updateCart() {
    var container = document.getElementById('cart-items-container');
    if (container == null) {
        return;
    }

    var items = container.querySelectorAll('.cart-item');
    var totalQty = 0;
    var totalPrice = 0;

    for (var i = 0; i < items.length; i++) {
        var qty = Number(items[i].dataset.qty);
        var price = Number(items[i].dataset.price);
        items[i].querySelector('.qty-num').textContent = toFa(qty);
        totalQty = totalQty + qty;
        totalPrice = totalPrice + qty * price;
    }

    document.getElementById('cart-badge').textContent = toFa(totalQty);
    document.getElementById('drawer-cart-count').textContent = toFa(totalQty) + ' آیتم';
    document.getElementById('cart-total-price').textContent = toFa(totalPrice) + ' تومان';

    // اگر سبد خالی بود پیام خالی بودن را نشان بده
    var emptyMessage = document.getElementById('cart-empty');
    if (items.length > 0) {
        emptyMessage.classList.add('d-none');
    } else {
        emptyMessage.classList.remove('d-none');
    }
}

function addToCart(id, name, price, img) {
    var container = document.getElementById('cart-items-container');
    var existing = container.querySelector('.cart-item[data-id="' + id + '"]');

    if (existing != null) {
        // این غذا قبلاً در سبد بوده، فقط تعدادش زیاد می‌شود
        existing.dataset.qty = Number(existing.dataset.qty) + 1;
    } else {
        var html = '';
        html += '<div class="cart-item" data-id="' + id + '" data-price="' + price + '" data-qty="1">';
        html += '  <img src="' + img + '" alt="' + name + '" class="cart-item-img">';
        html += '  <div class="cart-item-info">';
        html += '    <h4 class="cart-item-name">' + name + '</h4>';
        html += '    <span class="cart-item-price">' + toFa(price) + ' تومان</span>';
        html += '  </div>';
        html += '  <div class="qty-box">';
        html += '    <button type="button" data-action="inc" class="qty-btn">+</button>';
        html += '    <span class="qty-num">۱</span>';
        html += '    <button type="button" data-action="dec" class="qty-btn">-</button>';
        html += '  </div>';
        html += '</div>';
        container.insertAdjacentHTML('beforeend', html);
    }
    updateCart();
}

function clearCart() {
    var items = document.querySelectorAll('#cart-items-container .cart-item');
    for (var i = 0; i < items.length; i++) {
        items[i].remove();
    }
    updateCart();
}

function closeCartDrawer() {
    var drawer = document.getElementById('cartDrawer');
    var drawerObject = bootstrap.Offcanvas.getInstance(drawer);
    if (drawerObject != null) {
        drawerObject.hide();
    }
}

function setupCart() {
    var container = document.getElementById('cart-items-container');
    if (container == null) {
        return;
    }

    // دکمه‌های + و - داخل سبد
    container.addEventListener('click', function (e) {
        var btn = e.target.closest('.qty-btn');
        if (btn == null) {
            return;
        }
        var item = btn.closest('.cart-item');
        var qty = Number(item.dataset.qty);

        if (btn.dataset.action == 'inc') {
            qty = qty + 1;
        } else {
            qty = qty - 1;
        }

        if (qty <= 0) {
            item.remove();
        } else {
            item.dataset.qty = qty;
        }
        updateCart();
    });

    // دکمه‌های «افزودن به سبد» روی کارت غذاها (صفحه اصلی و منو)
    var addButtons = document.querySelectorAll('.add-cart-btn');
    for (var i = 0; i < addButtons.length; i++) {
        addButtons[i].addEventListener('click', function () {
            var card = this.closest('[data-id]');
            addToCart(card.dataset.id, card.dataset.name, card.dataset.price, card.dataset.img);
            showToast('«' + card.dataset.name + '» به سبد سفارش اضافه شد.');
        });
    }

    updateCart();
}


// ---------- منوی موبایل ----------

function setupMobileMenu() {
    var menu = document.getElementById('mobileMenu');
    if (menu == null) {
        return;
    }
    // با کلیک روی هر لینک، منو بسته شود
    var links = menu.querySelectorAll('a');
    for (var i = 0; i < links.length; i++) {
        links[i].addEventListener('click', function () {
            menu.classList.remove('show');
        });
    }
}


// =====================================================
// صفحه اصلی (index.html)
// =====================================================

var selectedCategory = 'all';

// نمایش غذاهای یک دسته در اسلایدر
function showFoodCategory(category) {
    selectedCategory = category;

    // تب‌ها
    var tabs = document.querySelectorAll('.filter-tab');
    for (var i = 0; i < tabs.length; i++) {
        if (tabs[i].dataset.filter == category) {
            setActive(tabs, tabs[i]);
        }
    }

    // کارت‌ها
    var cards = document.querySelectorAll('.slider-card');
    var visibleCount = 0;
    for (var j = 0; j < cards.length; j++) {
        if (category == 'all' || cards[j].dataset.category == category) {
            cards[j].classList.remove('d-none');
            visibleCount = visibleCount + 1;
        } else {
            cards[j].classList.add('d-none');
        }
    }

    document.getElementById('food-slider').scrollLeft = 0;

    // نقطه‌های زیر اسلایدر
    var dotCount = Math.ceil(visibleCount / 2);
    if (dotCount < 1) {
        dotCount = 1;
    }
    var dotsHtml = '';
    for (var k = 0; k < dotCount; k++) {
        if (k == 0) {
            dotsHtml += '<span class="slider-dot is-active"></span>';
        } else {
            dotsHtml += '<span class="slider-dot"></span>';
        }
    }
    document.getElementById('food-dots').innerHTML = dotsHtml;
}

// فعال شدن نقطه مناسب هنگام اسکرول اسلایدر
function updateFoodDots() {
    var slider = document.getElementById('food-slider');
    var dots = document.querySelectorAll('.slider-dot');
    if (dots.length <= 1) {
        return;
    }
    var maxScroll = slider.scrollWidth - slider.clientWidth;
    if (maxScroll <= 0) {
        return;
    }
    var progress = Math.abs(slider.scrollLeft) / maxScroll;
    var activeIndex = Math.round(progress * (dots.length - 1));
    setActive(dots, dots[activeIndex]);
}

function setupHomeCategories() {
    var cards = document.querySelectorAll('.category-card');
    for (var i = 0; i < cards.length; i++) {
        cards[i].addEventListener('click', function () {
            showFoodCategory(this.dataset.cat);
            document.getElementById('online-order').scrollIntoView({ behavior: 'smooth' });
        });
    }
}

function setupHomeReservation() {
    var hallButtons = document.querySelectorAll('.hall-btn');
    var dateButtons = document.querySelectorAll('.date-btn');
    var timeButtons = document.querySelectorAll('.time-slot-btn, .time-btn:not(.is-full)');
    var successBox = document.getElementById('reservation-success');

    // بعد از هر تغییر، پیام موفقیت قبلی پنهان شود
    function hideSuccess() {
        successBox.classList.add('d-none');
    }

    for (var i = 0; i < hallButtons.length; i++) {
        hallButtons[i].addEventListener('click', function () {
            setActive(hallButtons, this);
            document.getElementById('summary-hall').textContent = this.dataset.hall;
            hideSuccess();
        });
    }

    document.getElementById('guests-select').addEventListener('change', function () {
        document.getElementById('summary-guests').textContent = this.value;
        hideSuccess();
    });

    for (var j = 0; j < dateButtons.length; j++) {
        dateButtons[j].addEventListener('click', function () {
            setActive(dateButtons, this);
            document.getElementById('summary-date').textContent = this.dataset.date;
            hideSuccess();
        });
    }

    for (var k = 0; k < timeButtons.length; k++) {
        timeButtons[k].addEventListener('click', function () {
            setActive(timeButtons, this);
            document.getElementById('summary-time').textContent = 'ساعت ' + this.dataset.time;
            hideSuccess();
        });
    }

    document.getElementById('reservation-form').addEventListener('submit', function (e) {
        e.preventDefault();

        var activeTime = document.querySelector('.time-btn.is-active');
        if (activeTime == null) {
            showToast('لطفاً ابتدا یکی از سانس‌های زمانی آزاد را انتخاب کنید.');
            return;
        }

        // اطلاعات رزرو را از صفحه می‌خوانیم
        var hall = document.querySelector('.hall-btn.is-active').dataset.hall;
        var guests = document.getElementById('guests-select').value;
        var date = document.querySelector('.date-btn.is-active').dataset.date;
        var time = activeTime.dataset.time;
        var guestName = document.getElementById('res-name').value.trim();
        var trackingCode = 'RSH-' + Math.floor(10000 + Math.random() * 90000);

        document.getElementById('reservation-msg').textContent =
            guestName + ' عزیز، میز شما در «' + hall + '» برای ' + guests +
            ' در تاریخ ' + date + ' ساعت ' + time + ' ثبت شد. کد رهگیری: ' + trackingCode;
        successBox.classList.remove('d-none');
        showToast('رزرو میز شما با موفقیت ثبت شد!');
    });
}

function setupHomeFoodSlider() {
    var slider = document.getElementById('food-slider');

    // سایت راست‌چین است، برای همین جهت اسکرول برعکس است
    document.getElementById('food-prev-btn').addEventListener('click', function () {
        slider.scrollBy({ left: 330, behavior: 'smooth' });
    });
    document.getElementById('food-next-btn').addEventListener('click', function () {
        slider.scrollBy({ left: -330, behavior: 'smooth' });
    });
    slider.addEventListener('scroll', updateFoodDots);

    var tabs = document.querySelectorAll('.filter-tab');
    for (var i = 0; i < tabs.length; i++) {
        tabs[i].addEventListener('click', function () {
            showFoodCategory(this.dataset.filter);
        });
    }

    showFoodCategory('all');
}

function setupHomeReviews() {
    var slider = document.getElementById('reviews-slider');
    document.getElementById('review-prev-btn').addEventListener('click', function () {
        slider.scrollBy({ left: 380, behavior: 'smooth' });
    });
    document.getElementById('review-next-btn').addEventListener('click', function () {
        slider.scrollBy({ left: -380, behavior: 'smooth' });
    });
}

function setupHomeForms() {
    document.getElementById('login-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var modal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
        if (modal != null) {
            modal.hide();
        }
        showToast('کد تایید به شماره همراه شما ارسال شد (حالت نمایشی).');
    });

    document.getElementById('contact-form').addEventListener('submit', function (e) {
        e.preventDefault();
        this.reset();
        showToast('پیام شما با موفقیت برای مدیریت رستوران ریشه ارسال شد.');
    });

    document.getElementById('checkout-btn').addEventListener('click', function () {
        var items = document.querySelectorAll('#cart-items-container .cart-item');
        if (items.length == 0) {
            showToast('ابتدا غذایی را به سبد سفارش اضافه کنید.');
            return;
        }
        clearCart();
        closeCartDrawer();
        showToast('سفارش شما با موفقیت ثبت شد و به آشپزخانه ارسال گردید!');
    });
}

function setupHomePage() {
    if (document.getElementById('food-slider') == null) {
        return;
    }
    setupHomeCategories();
    setupHomeReservation();
    setupHomeFoodSlider();
    setupHomeReviews();
    setupHomeForms();
}


// =====================================================
// صفحه منو (menu.html)
// =====================================================

var menuCategory = 'all';

// فیلتر، جستجو و مرتب‌سازی کارت‌های منو
function applyMenuFilters() {
    var search = document.getElementById('menu-search').value.trim().toLowerCase();
    var sort = document.getElementById('menu-sort').value;
    var specialOnly = document.getElementById('special-only').checked;
    var grid = document.getElementById('menu-grid');
    var emptyBox = document.getElementById('menu-empty');

    var items = Array.prototype.slice.call(document.querySelectorAll('.menu-item'));

    // مرتب‌سازی
    items.sort(function (a, b) {
        if (sort == 'price-asc') {
            return Number(a.dataset.price) - Number(b.dataset.price);
        }
        if (sort == 'price-desc') {
            return Number(b.dataset.price) - Number(a.dataset.price);
        }
        if (sort == 'popular') {
            var popularA = a.dataset.popular == 'true' ? 1 : 0;
            var popularB = b.dataset.popular == 'true' ? 1 : 0;
            if (popularA != popularB) {
                return popularB - popularA;
            }
        }
        return Number(a.dataset.order) - Number(b.dataset.order);
    });

    // چیدن کارت‌ها به ترتیب جدید و مخفی کردن کارت‌هایی که با فیلتر نمی‌خوانند
    var visibleCount = 0;
    for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var show = true;

        if (menuCategory != 'all' && item.dataset.category != menuCategory) {
            show = false;
        }
        if (specialOnly && item.dataset.special != 'true') {
            show = false;
        }
        if (search != '') {
            var text = item.dataset.name.toLowerCase() + ' ' + item.dataset.desc.toLowerCase();
            if (text.indexOf(search) == -1) {
                show = false;
            }
        }

        if (show) {
            item.classList.remove('d-none');
            visibleCount = visibleCount + 1;
        } else {
            item.classList.add('d-none');
        }
        grid.insertBefore(item, emptyBox);
    }

    document.getElementById('results-count').textContent = 'نمایش ' + toFa(visibleCount) + ' مورد از منو';

    if (visibleCount == 0) {
        emptyBox.classList.remove('d-none');
    } else {
        emptyBox.classList.add('d-none');
    }

    // دکمه حذف فیلترها فقط وقتی فیلتری فعال است
    var resetButton = document.getElementById('reset-filters-btn');
    if (menuCategory != 'all' || search != '' || specialOnly || sort != 'default') {
        resetButton.classList.remove('d-none');
    } else {
        resetButton.classList.add('d-none');
    }
}

// باز کردن پنجره جزئیات غذا
function openFoodDetail(card) {
    var html = '';
    html += '<img src="' + card.dataset.img + '" alt="' + card.dataset.name + '" class="detail-img">';
    html += '<div class="detail-body stack-4">';
    html += '  <div class="detail-top">';
    html += '    <span class="pill-soft">' + card.dataset.categoryLabel + '</span>';
    html += '    <span class="detail-meta">آماده‌سازی: ' + card.dataset.prep + ' | ' + card.dataset.calories + '</span>';
    html += '  </div>';
    html += '  <h3 class="detail-title">' + card.dataset.name + '</h3>';
    html += '  <p class="detail-desc">' + card.dataset.desc + '</p>';
    html += '  <div class="detail-foot">';
    html += '    <span class="detail-price">' + toFa(card.dataset.price) + ' تومان</span>';
    html += '    <button type="button" id="modal-add-btn" class="btn-terra size-modal">افزودن به سبد سفارش</button>';
    html += '  </div>';
    html += '</div>';
    document.getElementById('food-detail-content').innerHTML = html;

    var modalElement = document.getElementById('foodDetailModal');
    var modal = bootstrap.Modal.getOrCreateInstance(modalElement);
    modal.show();

    document.getElementById('modal-add-btn').addEventListener('click', function () {
        addToCart(card.dataset.id, card.dataset.name, card.dataset.price, card.dataset.img);
        showToast('«' + card.dataset.name + '» به سبد سفارش اضافه شد.');
        modal.hide();
    });
}

function setupMenuPage() {
    if (document.getElementById('menu-grid') == null) {
        return;
    }

    // تب‌های دسته‌بندی
    var tabs = document.querySelectorAll('.menu-tab');
    for (var i = 0; i < tabs.length; i++) {
        tabs[i].addEventListener('click', function () {
            setActive(tabs, this);
            menuCategory = this.dataset.cat;
            applyMenuFilters();
        });
    }

    document.getElementById('menu-search').addEventListener('input', applyMenuFilters);
    document.getElementById('menu-sort').addEventListener('change', applyMenuFilters);
    document.getElementById('special-only').addEventListener('change', applyMenuFilters);

    // حذف همه فیلترها
    document.getElementById('reset-filters-btn').addEventListener('click', function () {
        menuCategory = 'all';
        document.getElementById('menu-search').value = '';
        document.getElementById('menu-sort').value = 'default';
        document.getElementById('special-only').checked = false;
        setActive(tabs, tabs[0]);
        applyMenuFilters();
    });

    // کلیک روی عکس یا اسم غذا => جزئیات
    var triggers = document.querySelectorAll('.detail-trigger');
    for (var j = 0; j < triggers.length; j++) {
        triggers[j].addEventListener('click', function () {
            openFoodDetail(this.closest('.menu-item'));
        });
    }

    applyMenuFilters();
}


// =====================================================
// صفحه پنل کاربری (user.html)
// =====================================================

function setupUserPage() {
    if (document.getElementById('profile-form') == null) {
        return;
    }

    // تب‌های داشبورد
    var tabButtons = document.querySelectorAll('.side-tab[data-tab]');
    var sections = document.querySelectorAll('.panel-section');
    for (var i = 0; i < tabButtons.length; i++) {
        tabButtons[i].addEventListener('click', function () {
            setActive(tabButtons, this);
            for (var j = 0; j < sections.length; j++) {
                sections[j].classList.add('d-none');
            }
            document.getElementById('tab-' + this.dataset.tab).classList.remove('d-none');
        });
    }

    // دکمه تکمیل سفارش در کشوی سبد
    document.getElementById('checkout-drawer-btn').addEventListener('click', function () {
        var items = document.querySelectorAll('#cart-items-container .cart-item');
        if (items.length == 0) {
            showToast('سبد سفارش شما خالی است.');
            return;
        }
        clearCart();
        closeCartDrawer();
        showToast('درخواست تکمیل سفارش ثبت شد (آماده اتصال به درگاه).');
    });

    // فرم ویرایش پروفایل
    document.getElementById('profile-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var newName = document.getElementById('profile-name').value.trim();
        var newPhone = document.getElementById('profile-phone').value.trim();
        if (newName != '') {
            document.getElementById('sidebar-user-name').textContent = newName;
        }
        if (newPhone != '') {
            document.getElementById('sidebar-user-phone').textContent = newPhone;
        }
        showToast('اطلاعات حساب کاربری با موفقیت به‌روزرسانی شد.');
    });

    // مشاهده فاکتور
    var invoiceButtons = document.querySelectorAll('.invoice-btn');
    for (var k = 0; k < invoiceButtons.length; k++) {
        invoiceButtons[k].addEventListener('click', function () {
            showToast('فاکتور سفارش ' + this.dataset.invoice + ' آماده نمایش است.');
        });
    }

    // سفارش مجدد
    var reorderButtons = document.querySelectorAll('.reorder-btn');
    for (var m = 0; m < reorderButtons.length; m++) {
        reorderButtons[m].addEventListener('click', function () {
            showToast('«' + this.dataset.reorder + '» به سبد سفارش شما اضافه شد.');
        });
    }

    // لغو رزرو (نمایشی)
    document.getElementById('cancel-res-btn').addEventListener('click', function () {
        var html = '';
        html += '<div class="col-12">';
        html += '  <div class="card-box empty-box small">';
        html += '    <p>رزرو پیشین لغو شد و میز فعالی ثبت نشده است.</p>';
        html += '    <a href="index.html#reservation" class="link-terra">ثبت رزرو جدید در صفحه اصلی</a>';
        html += '  </div>';
        html += '</div>';
        document.getElementById('reservations-list').innerHTML = html;
        showToast('رزرو میز لغو شد.');
    });

    // خروج (نمایشی)
    document.getElementById('logout-btn').addEventListener('click', function () {
        showToast('از حساب کاربری خارج شدید (حالت نمایشی).');
    });
}


// =====================================================
// صفحه تسویه حساب (checkout.html)
// =====================================================

var deliveryFee = 35000;
var discountRate = 0;

// محاسبه دوباره جمع‌ها و نمایش آنها
function updateCheckout() {
    var items = document.querySelectorAll('.checkout-item');
    var totalQty = 0;
    var subtotal = 0;

    for (var i = 0; i < items.length; i++) {
        var qty = Number(items[i].dataset.qty);
        var price = Number(items[i].dataset.price);
        items[i].querySelector('.qty-num').textContent = toFa(qty);
        totalQty = totalQty + qty;
        subtotal = subtotal + qty * price;
    }

    document.getElementById('checkout-item-count').textContent = toFa(totalQty) + ' قلم';

    var emptyMessage = document.getElementById('checkout-empty');
    if (items.length == 0) {
        emptyMessage.classList.remove('d-none');
    } else {
        emptyMessage.classList.add('d-none');
    }

    // اگر سبد خالی باشد هزینه ارسال هم صفر است
    var fee = 0;
    if (items.length > 0) {
        fee = deliveryFee;
    }
    var discount = Math.round(subtotal * discountRate);
    var finalTotal = subtotal + fee - discount;
    if (finalTotal < 0) {
        finalTotal = 0;
    }

    document.getElementById('subtotal-price').textContent = toFa(subtotal) + ' تومان';
    if (fee == 0) {
        document.getElementById('delivery-fee-price').textContent = 'رایگان';
    } else {
        document.getElementById('delivery-fee-price').textContent = toFa(fee) + ' تومان';
    }

    var discountRow = document.getElementById('discount-row');
    if (discount > 0) {
        discountRow.classList.remove('d-none');
        document.getElementById('discount-amount-price').textContent = toFa(discount) + '- تومان';
    } else {
        discountRow.classList.add('d-none');
    }

    document.getElementById('final-total-price').textContent = toFa(finalTotal) + ' تومان';
}

function setupCheckoutPage() {
    if (document.getElementById('checkout-form') == null) {
        return;
    }

    updateCheckout();

    // انتخاب شیوه تحویل
    var deliveryButtons = document.querySelectorAll('.delivery-btn');
    for (var i = 0; i < deliveryButtons.length; i++) {
        deliveryButtons[i].addEventListener('click', function () {
            setActive(deliveryButtons, this);
            deliveryFee = Number(this.dataset.fee);

            var addressInput = document.getElementById('customer-address');
            var addressWrapper = document.getElementById('address-field-wrapper');
            if (this.dataset.method == 'pickup') {
                addressInput.required = false;
                addressWrapper.classList.add('is-dim');
            } else {
                addressInput.required = true;
                addressWrapper.classList.remove('is-dim');
            }
            updateCheckout();
        });
    }

    // پر کردن اطلاعات از حساب کاربری
    document.getElementById('fill-default-address').addEventListener('click', function () {
        document.getElementById('customer-name').value = 'علی رضایی';
        document.getElementById('customer-phone').value = '09123456789';
        document.getElementById('customer-address').value = 'تهران، خیابان فرشته، کوچه نیلوفر، پلاک ۱۲، واحد ۴';
        showToast('اطلاعات حساب کاربری جایگذاری شد.');
    });

    // دکمه‌های + و - آیتم‌ها
    document.getElementById('checkout-items').addEventListener('click', function (e) {
        var btn = e.target.closest('.qty-btn');
        if (btn == null) {
            return;
        }
        var item = btn.closest('.checkout-item');
        var qty = Number(item.dataset.qty);

        if (btn.dataset.action == 'inc') {
            qty = qty + 1;
        } else {
            qty = qty - 1;
        }

        if (qty <= 0) {
            item.remove();
        } else {
            item.dataset.qty = qty;
        }
        updateCheckout();
    });

    // کد تخفیف
    document.getElementById('apply-discount-btn').addEventListener('click', function () {
        var code = document.getElementById('discount-input').value.trim().toUpperCase();
        var feedback = document.getElementById('discount-feedback');
        feedback.classList.remove('d-none');

        if (code == 'RISHEH10') {
            discountRate = 0.1;
            feedback.className = 'feedback fb-ok';
            feedback.textContent = 'کد تخفیف ۱۰٪ با موفقیت اعمال شد.';
            updateCheckout();
            showToast('تخفیف ۱۰ درصدی اعمال گردید.');
        } else {
            discountRate = 0;
            feedback.className = 'feedback fb-err';
            feedback.textContent = 'کد تخفیف معتبر نیست. از کد RISHEH10 استفاده کنید.';
            updateCheckout();
        }
    });

    // ثبت نهایی سفارش
    document.getElementById('checkout-form').addEventListener('submit', function (e) {
        e.preventDefault();

        var items = document.querySelectorAll('.checkout-item');
        if (items.length == 0) {
            showToast('سبد سفارش شما خالی است.');
            return;
        }

        var name = document.getElementById('customer-name').value.trim();
        var trackingCode = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
        var totalText = document.getElementById('final-total-price').textContent;

        // سبد را خالی می‌کنیم
        for (var j = 0; j < items.length; j++) {
            items[j].remove();
        }
        discountRate = 0;
        updateCheckout();

        var confirmedBox = document.getElementById('order-confirmed-box');
        document.getElementById('order-confirmed-details').textContent =
            name + ' عزیز، سفارش شما با کد پیگیری #' + trackingCode + ' و مبلغ ' + totalText +
            ' ثبت شد و در صف آماده‌سازی قرار گرفت.';
        confirmedBox.classList.remove('d-none');
        confirmedBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        showToast('سفارش شما با موفقیت ثبت شد!');
    });
}


// =====================================================
// اجرای برنامه بعد از لود شدن صفحه
// =====================================================

document.addEventListener('DOMContentLoaded', function () {
    setupMobileMenu();
    setupCart();
    setupHomePage();
    setupMenuPage();
    setupUserPage();
    setupCheckoutPage();
});
