(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const cities = ["Львів", "Київ", "Харків", "Житомир", "Одеса", "Тернопіль", "Чернівці"];

    const cars = {
        "s-class": {
            name: "Mercedes-Benz S-Class",
            image: "assets/images/car-1.png",
            imageAvif: "assets/images/car-1.avif",
            alt: "Mercedes-Benz S-Class",
            category: "LUXURY SEDAN",
            price: "350 $ / день",
            description: "Флагманський седан для ділових поїздок і комфортних подорожей.",
            transmission: "Автомат",
            seats: "4 місця",
            bookings: [
                { city: "Львів", startOffset: 1, endOffset: 4 },
                { city: "Одеса", startOffset: 10, endOffset: 13 },
                { city: "Тернопіль", startOffset: 1, endOffset: 4 },
            ],
        },
        x5: {
            name: "BMW X5",
            image: "assets/images/car-2.png",
            imageAvif: "assets/images/car-2.avif",
            alt: "BMW X5",
            category: "PREMIUM SUV",
            price: "220 $ / день",
            description: "Просторий преміальний SUV для комфортних поїздок містом і за його межами.",
            transmission: "Автомат",
            seats: "5 місць",
            bookings: [
                { city: "Київ", startOffset: 1, endOffset: 4 },
                { city: "Житомир", startOffset: 10, endOffset: 13 },
                { city: "Чернівці", startOffset: 1, endOffset: 4 },
            ],
        },
        "range-rover": {
            name: "Range Rover Sport",
            image: "assets/images/car-3.png",
            imageAvif: "assets/images/car-3.avif",
            alt: "Range Rover Sport",
            category: "PREMIUM SUV",
            price: "300 $ / день",
            description: "Преміальний позашляховик із комфортним салоном для міста та подорожей.",
            transmission: "Автомат",
            seats: "5 місць",
            bookings: [
                { city: "Харків", startOffset: 1, endOffset: 4 },
                { city: "Тернопіль", startOffset: 10, endOffset: 13 },
                { city: "Київ", startOffset: 1, endOffset: 4 },
            ],
        },
        porsche: {
            name: "Porsche 911",
            image: "assets/images/car-4.png",
            imageAvif: "assets/images/car-4.avif",
            alt: "Porsche 911",
            category: "SPORTS COUPE",
            price: "400 $ / день",
            description: "Спортивне купе для яскравих поїздок і особливих подій.",
            transmission: "Автомат",
            seats: "2 місця",
            bookings: [
                { city: "Чернівці", startOffset: 1, endOffset: 4 },
                { city: "Львів", startOffset: 10, endOffset: 13 },
                { city: "Одеса", startOffset: 1, endOffset: 4 },
            ],
        },
    };

    const toInputDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    const parseInputDate = (value) => {
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");

        if (!match) {
            return null;
        }

        const [, year, month, day] = match;
        const date = new Date(Number(year), Number(month) - 1, Number(day));

        return toInputDate(date) === value ? date : null;
    };

    const addDaysToInput = (value, days) => {
        const date = parseInputDate(value);

        if (!date) {
            return "";
        }

        date.setDate(date.getDate() + days);
        return toInputDate(date);
    };

    const isAvailable = (carId, city, pickupDate, returnDate) => {
        const car = Object.hasOwn(cars, carId) ? cars[carId] : null;
        const pickup = parseInputDate(pickupDate);
        const returnDay = parseInputDate(returnDate);

        if (
            !car ||
            !cities.includes(city) ||
            !pickup ||
            !returnDay ||
            pickupDate < toInputDate(today) ||
            returnDate <= pickupDate
        ) {
            return false;
        }

        return !car.bookings.some((booking) => {
            if (booking.city !== city) {
                return false;
            }

            const bookingStart = addDaysToInput(toInputDate(today), booking.startOffset);
            const bookingEnd = addDaysToInput(toInputDate(today), booking.endOffset);

            return pickupDate < bookingEnd && returnDate > bookingStart;
        });
    };

    const formatDate = (value) => {
        const date = parseInputDate(value);

        return date ? new Intl.DateTimeFormat("uk-UA").format(date) : value;
    };

    window.rentluxAvailability = Object.freeze({
        cities: Object.freeze(cities),
        cars: Object.freeze(cars),
        minPickupDate: toInputDate(today),
        defaultPickupDate: addDaysToInput(toInputDate(today), 1),
        defaultReturnDate: addDaysToInput(toInputDate(today), 2),
        addDaysToInput,
        formatDate,
        isAvailable,
    });
})();
