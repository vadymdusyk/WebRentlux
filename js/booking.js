const availability = window.rentluxAvailability;
const params = new URLSearchParams(window.location.search);
const carId = params.get("car");
const city = params.get("city");
const pickupDate = params.get("pickup");
const returnDate = params.get("return");
const car = Object.hasOwn(availability.cars, carId) ? availability.cars[carId] : null;
const bookingContent = document.querySelector("#booking-content");
const bookingError = document.querySelector("#booking-page-error");
const errorTitle = document.querySelector("#booking-error-title");
const errorMessage = document.querySelector("#booking-error-message");

if (!car || !availability.isAvailable(carId, city, pickupDate, returnDate)) {
    errorTitle.textContent = car ? "Це авто вже зайняте" : "Автомобіль не знайдено";
    errorMessage.textContent = car
        ? `На жаль, ${car.name} зараз недоступний у місті ${city || "—"} на вибрані дати. Поверніться до пошуку й оберіть інше авто або період.`
        : "Поверніться до каталогу та виберіть автомобіль із доступних варіантів.";
    bookingError.hidden = false;
} else {
    const form = document.querySelector("#booking-form");
    const customerCity = document.querySelector("#customer-city");
    const licenseInput = document.querySelector("#driver-license");
    const licenseError = document.querySelector("#license-error");
    const licensePreview = document.querySelector("#license-preview");
    const licensePreviewImage = document.querySelector("#license-preview-image");
    const confirmation = document.querySelector("#booking-confirmation");
    const confirmationMessage = document.querySelector("#confirmation-message");
    const bookingAvailabilityStatus = document.querySelector("#booking-availability-status");
    let previewUrl = null;

    bookingContent.hidden = false;
    document.querySelector("#booking-car-image").src = car.image;
    document.querySelector("#booking-car-image").alt = car.alt;
    document.querySelector("#booking-car-category").textContent = car.category;
    document.querySelector("#booking-car-name").textContent = car.name;
    document.querySelector("#booking-car-description").textContent = car.description;
    document.querySelector("#booking-car-price").textContent = car.price;
    document.querySelector("#booking-car-transmission").textContent = car.transmission;
    document.querySelector("#booking-car-seats").textContent = car.seats;
    document.querySelector("#booking-pickup-city").textContent = city;
    document.querySelector("#booking-pickup-date").textContent = availability.formatDate(pickupDate);
    document.querySelector("#booking-return-date").textContent = availability.formatDate(returnDate);
    bookingAvailabilityStatus.textContent = "Автомобіль вільний на вибрані дати.";
    customerCity.value = city;

    const clearPreview = () => {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            previewUrl = null;
        }

        licensePreviewImage.removeAttribute("src");
        licensePreview.hidden = true;
        licensePreview.classList.add("hidden");
    };

    licenseInput.addEventListener("change", () => {
        clearPreview();
        licenseInput.setCustomValidity("");
        licenseError.textContent = "";

        const file = licenseInput.files[0];

        if (!file) {
            return;
        }

        const hasImageType = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
        const hasImageExtension = /\.(jpe?g|png|webp)$/i.test(file.name);
        const isImage = hasImageType || hasImageExtension;

        if (!isImage || file.size > 5 * 1024 * 1024) {
            const message = !isImage
                ? "Оберіть фото у форматі JPG, PNG або WEBP."
                : "Розмір фото не має перевищувати 5 МБ.";

            licenseInput.setCustomValidity(message);
            licenseError.textContent = message;
            return;
        }

        previewUrl = URL.createObjectURL(file);
        licensePreviewImage.src = previewUrl;
        licensePreview.hidden = false;
        licensePreview.classList.remove("hidden");
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!form.reportValidity()) {
            return;
        }

        if (!availability.isAvailable(carId, city, pickupDate, returnDate)) {
            bookingAvailabilityStatus.textContent = "Автомобіль більше не вільний на вибрані дати. Поверніться до пошуку.";
            bookingAvailabilityStatus.classList.remove("text-[#315d3b]");
            bookingAvailabilityStatus.classList.add("text-red-700");
            return;
        }

        confirmationMessage.textContent =
            `Демо-заявку на ${car.name} у місті ${city} з ${availability.formatDate(pickupDate)} до ${availability.formatDate(returnDate)} підготовлено.`;
        confirmation.showModal();
    });

    document.querySelector("#close-confirmation").addEventListener("click", () => {
        confirmation.close();
    });

    confirmation.addEventListener("close", () => {
        form.reset();
        licenseInput.setCustomValidity("");
        licenseError.textContent = "";
        clearPreview();
    });

    window.addEventListener("pagehide", clearPreview);
}
