
document.addEventListener("DOMContentLoaded", () => {
    const input = document.getElementById("packageSearch");
    const results = document.getElementById("packageSearchResults");
    const form = document.getElementById("packageSearchForm");

    if (!input || !results || !form) {
        console.error("Search HTML elements not found");
        return;
    }

    const packages = [
        { name: "Manali Escape", price: "₹7,500/person", url: "/manali-itinerary.html" },
        { name: "Kuari Pass Trek", price: "₹7,500/person", url: "/kuari-pass.html" },
        { name: "Kedarnath Yatra", price: "₹16,000/person", url: "/kedarnath-itinerary.html" },
        { name: "Kerala Trails", price: "₹12,000/person", url: "/kerala-itinerary.html" },
        { name: "Kashi Divine Yatra", price: "₹10,000/person", url: "/kashi-itinerary.html" },
        { name: "Rishikesh Mussoorie", price: "₹21,500/person", url: "/rishikesh-mussoorie.html" },
        { name: "Gokarna Dandeli", price: "₹7,500/person", url: "/dandeli-itinerary.html" },
        { name: "Enchanting Kerala", price: "₹16,000/person", url: "/enchanting-kerala.html" }
    ];

    function searchPackages() {
        const query = input.value.trim().toLowerCase();
        results.replaceChildren();

        if (!query) {
            results.hidden = true;
            return;
        }

        const matches = packages.filter(item =>
            item.name.toLowerCase().includes(query)
        );

        if (matches.length === 0) {
            const empty = document.createElement("p");
            empty.textContent = "No packages found. Try another destination.";
            results.appendChild(empty);
        } else {
            matches.forEach(item => {
                const link = document.createElement("a");
                link.href = item.url;

                const title = document.createElement("strong");
                title.textContent = item.name;

                const price = document.createElement("small");
                price.textContent = item.price;

                link.append(title, price);
                results.appendChild(link);
            });
        }

        results.hidden = false;
    }

    input.addEventListener("input", searchPackages);

    form.addEventListener("submit", event => {
        event.preventDefault();
        const query = input.value.trim().toLowerCase();
        const match = packages.find(item =>
            item.name.toLowerCase().includes(query)
        );

        if (match) {
            window.location.href = match.url;
        } else {
            searchPackages();
        }
    });
});
