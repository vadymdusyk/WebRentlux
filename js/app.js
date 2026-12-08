const availabilityForm = document.querySelector("#availability-search");

if (availabilityForm) {
    const availability = window.rentluxAvailability;
    const cityInput = availabilityForm.querySelector("#pickup-city");
    const pickupInput = availabilityForm.querySelector("#pickup-date");
    const returnInput = availabilityForm.querySelector("#return-date");
    const resultsSection = document.querySelector("#availability-results");
    const resultsGrid = document.querySelector("#availability-results-grid");
    const status = document.querySelector("#availability-status");
    const emptyState = document.querySelector("#availability-empty");
    const sourceVehicles = Array.from(document.querySelectorAll("#vehicles [data-availability-id]"));
    const vehicles = sourceVehicles.map((vehicle) => {
        const resultVehicle = vehicle.cloneNode(true);

        resultVehicle.removeAttribute("id");
        resultsGrid.append(resultVehicle);

        return resultVehicle;
    });
    let hasSearched = false;

    const updateReturnMinimum = () => {
        const minimumReturn = availability.addDaysToInput(pickupInput.value, 1);

        if (!minimumReturn) {
            return;
        }

        returnInput.min = minimumReturn;

        if (!returnInput.value || returnInput.value < minimumReturn) {
            returnInput.value = minimumReturn;
        }
    };

    const updateAvailability = () => {
        const city = cityInput.value;
        const pickupDate = pickupInput.value;
        const returnDate = returnInput.value;
        let availableCount = 0;

        vehicles.forEach((vehicle) => {
            const isAvailable = availability.isAvailable(
                vehicle.dataset.availabilityId,
                city,
                pickupDate,
                returnDate,
            );

            vehicle.hidden = !isAvailable;

            if (isAvailable) {
                availableCount += 1;
            }
        });

        emptyState.hidden = availableCount !== 0;
        status.textContent =
            availableCount === 0
                ? `У місті ${city} немає вільних авто на вибраний період.`
                : `Доступно автомобілів: ${availableCount}. ${city}, ${availability.formatDate(pickupDate)} — ${availability.formatDate(returnDate)}.`;
    };

    const showResults = () => {
        resultsSection.hidden = false;
        resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const bookingUrl = (carId) => {
        const params = new URLSearchParams({
            car: carId,
            city: cityInput.value,
            pickup: pickupInput.value,
            return: returnInput.value,
        });

        return `booking.html?${params.toString()}`;
    };

    const updateBookingLinks = () => {
        document.querySelectorAll("[data-book-car]").forEach((link) => {
            if (!(link instanceof HTMLAnchorElement)) {
                return;
            }

            const carId = link.closest("[data-availability-id]")?.dataset.availabilityId;

            if (carId) {
                link.href = bookingUrl(carId);
            }
        });
    };

    pickupInput.min = availability.minPickupDate;
    pickupInput.value = availability.defaultPickupDate;
    updateReturnMinimum();
    returnInput.value = availability.defaultReturnDate;
    updateBookingLinks();

    pickupInput.addEventListener("change", () => {
        updateReturnMinimum();
        updateBookingLinks();

        if (hasSearched) {
            updateAvailability();
        }
    });

    returnInput.addEventListener("change", () => {
        updateBookingLinks();

        if (hasSearched) {
            updateAvailability();
        }
    });

    cityInput.addEventListener("change", () => {
        updateBookingLinks();

        if (hasSearched) {
            updateAvailability();
        }
    });

    availabilityForm.addEventListener("submit", (event) => {
        event.preventDefault();

        if (availabilityForm.reportValidity()) {
            hasSearched = true;
            updateAvailability();
            showResults();
        }
    });

    document.addEventListener("click", (event) => {
        if (!(event.target instanceof Element)) {
            return;
        }

        const bookingLink = event.target.closest("[data-book-car]");
        const carCard = bookingLink?.closest("[data-availability-id]");

        if (!bookingLink || !carCard) {
            return;
        }

        event.preventDefault();

        if (!availabilityForm.reportValidity()) {
            availabilityForm.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
        }

        const carId = carCard.dataset.availabilityId;
        const city = cityInput.value;
        const pickupDate = pickupInput.value;
        const returnDate = returnInput.value;

        if (!availability.isAvailable(carId, city, pickupDate, returnDate)) {
            hasSearched = true;
            updateAvailability();
            status.textContent = `${availability.cars[carId].name} зараз недоступний у місті ${city} на вибрані дати. Оберіть інше авто або змініть дати.`;
            showResults();
            return;
        }

        window.location.href = bookingUrl(carId);
    });
}
