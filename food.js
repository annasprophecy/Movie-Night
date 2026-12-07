// Role #3 - Food Recommendations

(function ($) {
  "use strict";

  const foodRecommendations = {
    action: [
      {
        name: "Loaded Nachos",
        description: "A bold, shareable snack that fits an action-heavy movie night.",
        pricePerPerson: 4.0, diets: ["vegetarian", "nut-free"],
        image: "images/food/nachos.jpg",
      },
      {
        name: "Popcorn",
        description: "A classic movie snack that is easy to share with a group.",
        pricePerPerson: 2.0, diets: ["vegetarian", "vegan", "gluten-free", "dairy-free", "nut-free"],
        image: "images/food/popcorn.jpg",
      },
    ],
    adventure: [
      {
        name: "Trail Mix",
        description: "A portable snack that matches the adventurous theme.",
        pricePerPerson: 2.5, diets: ["vegetarian", "vegan", "gluten-free", "dairy-free"],
        image: "images/food/trail-mix.jpg",
      },
      {
        name: "Pretzel Bites",
        description: "A fun shareable snack for a long adventure movie.",
        pricePerPerson: 3.0, diets: ["vegetarian", "nut-free"],
        image: "images/food/pretzel-bites.jpg",
      },
    ],
    comedy: [
      {
        name: "Popcorn",
        description: "A simple classic that works well for a relaxed comedy night.",
        pricePerPerson: 2.0, diets: ["vegetarian", "vegan", "gluten-free", "dairy-free", "nut-free"],
        image: "images/food/popcorn.jpg",
      },
      {
        name: "Cookies",
        description: "A sweet and easy snack for a lighthearted movie night.",
        pricePerPerson: 2.5, diets: ["vegetarian", "nut-free"],
        image: "images/food/cookies.jpg",
      },
    ],
    romance: [
      {
        name: "Chocolate-Covered Strawberries",
        description: "A sweet pairing that fits a romantic movie night.",
        pricePerPerson: 4.0, diets: ["vegetarian", "gluten-free", "nut-free"],
        image: "images/food/chocolate-strawberries.jpg",
      },
      {
        name: "Mocktails",
        description: "A festive non-alcoholic drink option for couples or groups.",
        pricePerPerson: 3.5, diets: ["vegetarian", "vegan", "gluten-free", "dairy-free", "nut-free"],
        image: "images/food/mocktails.jpg",
      },
    ],
    horror: [
      {
        name: "Popcorn",
        description: "A familiar snack that is easy to eat during a scary movie.",
        pricePerPerson: 2.0, diets: ["vegetarian", "vegan", "gluten-free", "dairy-free", "nut-free"],
        image: "images/food/popcorn.jpg",
      },
      {
        name: "Gummy Candy",
        description: "A playful sweet snack that fits the spooky movie-night theme.",
        pricePerPerson: 2.5, diets: ["gluten-free", "dairy-free", "nut-free"],
        image: "images/food/gummy-candy.jpg",
      },
    ],
    drama: [
      {
        name: "Cheese and Crackers",
        description: "A simple snack pairing that fits a slower, more relaxed movie night.",
        pricePerPerson: 4.0, diets: ["vegetarian", "nut-free"],
        image: "images/food/cheese-crackers.jpg",
      },
      {
        name: "Fruit Cups",
        description: "A lighter snack option that is easy to portion for a group.",
        pricePerPerson: 3.0, diets: ["vegetarian", "vegan", "gluten-free", "dairy-free", "nut-free"],
        image: "images/food/fruit-cups.jpg",
      },
    ],
    documentary: [
      {
        name: "Fruit and Nut Mix",
        description: "A lighter snack for a more relaxed documentary viewing.",
        pricePerPerson: 3.0, diets: ["vegetarian", "vegan", "gluten-free", "dairy-free"],
        image: "images/food/fruit-nut-mix.jpg",
      },
      {
        name: "Sparkling Water",
        description: "A simple drink option that pairs well with almost any snack.",
        pricePerPerson: 1.5, diets: ["vegetarian", "vegan", "gluten-free", "dairy-free", "nut-free"],
        image: "images/food/sparkling-water.jpg",
      },
    ],
  };

  // Normalize movie genres.
  function normalizeGenre(genre) {
    if (genre && typeof genre === "object") genre = genre.name || genre.id;

    const value = String(genre || "").trim().toLowerCase();
    const aliases = {
      28: "action", 12: "adventure", 16: "animation", 35: "comedy",
      80: "crime", 99: "documentary", 18: "drama", 14: "fantasy",
      27: "horror", 10749: "romance", 878: "science fiction",
      53: "thriller", 37: "western", "rom-com": "romance",
      romcom: "romance", "romantic comedy": "romance",
    };

    return Object.prototype.hasOwnProperty.call(aliases, value)
      ? aliases[value] : value;
  }

  // Normalize dietary restrictions.
  function normalizeRestrictions(restrictions) {
    if (!restrictions) return [];

    const values = Array.isArray(restrictions)
      ? restrictions : String(restrictions).split(",");

    return values
      .map(item => String(item).trim().toLowerCase())
      .filter(item => item !== "" && item !== "none" && item !== "no restrictions");
  }

  function matchesDiet(item, restrictions) {
    return restrictions.every(restriction => item.diets.includes(restriction));
  }

  // Prioritize snacks based on the event type.
  function eventTypeScore(item, eventType) {
    const type = String(eventType || "").trim().toLowerCase();
    const name = item.name.toLowerCase();

    if (type === "family" &&
        (name.includes("popcorn") || name.includes("fruit"))) return 2;

    if (type === "couple" &&
        (name.includes("chocolate") || name.includes("mocktail"))) return 2;

    if ((type === "friends" || type === "group of friends") &&
        (name.includes("nachos") || name.includes("popcorn") ||
         name.includes("pretzel"))) return 2;

    return 0;
  }

  // Generate food recommendations.
  function getFoodRecommendation(options) {
    const settings = options || {};
    const inputGenres = Array.isArray(settings.genre)
      ? settings.genre : [settings.genre];
    const genres = inputGenres.map(normalizeGenre).filter(Boolean);
    const genre = genres[0] || "";

    const inputPeople = Number(settings.people);
    const people = Number.isInteger(inputPeople) && inputPeople >= 1
      ? inputPeople : 1;

    const rawBudget = settings.budget;
    const budget = Number(rawBudget);
    const hasBudget = rawBudget !== undefined && rawBudget !== null &&
      String(rawBudget).trim() !== "" && Number.isFinite(budget) && budget >= 0;

    const restrictions = normalizeRestrictions(settings.dietaryRestrictions);
    const eventType = settings.eventType || "";
    const genreOptions = [];

    // Combine snack options without duplicates.
    genres.forEach(function (name) {
      if (Object.prototype.hasOwnProperty.call(foodRecommendations, name)) {
        foodRecommendations[name].forEach(function (item) {
          if (!genreOptions.some(existing => existing.name === item.name)) {
            genreOptions.push(item);
          }
        });
      }
    });

    // General snack options for unsupported genres.
    if (!genreOptions.length) genreOptions.push(...foodRecommendations.comedy);

    const compatibleItems = genreOptions
      .filter(item => matchesDiet(item, restrictions))
      .map(item => ({
        name: item.name,
        description: item.description,
        pricePerPerson: item.pricePerPerson,
        estimatedCost: item.pricePerPerson * people,
        image: item.image,
        diets: item.diets,
        score: eventTypeScore(item, eventType),
      }))
      .sort((a, b) => b.score - a.score);

    const selectedItems = [];
    let estimatedTotal = 0;

    compatibleItems.forEach(function (item) {
      if (selectedItems.length >= 2) return;

      const newTotal = estimatedTotal + item.estimatedCost;
      if (!hasBudget || newTotal <= budget) {
        selectedItems.push(item);
        estimatedTotal = newTotal;
      }
    });

    return {
      genre, people, budget: hasBudget ? budget : null,
      dietaryRestrictions: restrictions, eventType,
      items: selectedItems, estimatedTotal,
    };
  }

  // Preload food images.
  function preloadFoodImages(items) {
    return items.map(function (item) {
      const image = new Image();
      image.src = item.image;
      return image;
    });
  }

  // Cancel previous food card timers.
  function clearFoodTimers(container) {
    (container.data("foodTimers") || []).forEach(timer => clearTimeout(timer));
    container.removeData("foodTimers").stop(true, true);
    container.find(".food-card").stop(true, true);
  }

  // Render food recommendations with timers.
  function renderFoodRecommendation(result, containerSelector) {
    const container = $(containerSelector || "#food-recommendations");
    if (!container.length) return;

    clearFoodTimers(container);
    container.empty().hide();

    if (!result.items.length) {
      $("<p>").addClass("food-message")
        .text("No food pairing matches the current budget and dietary restrictions.")
        .appendTo(container);
      container.fadeIn();
      return;
    }

    preloadFoodImages(result.items);
    const timers = [];

    result.items.forEach(function (item, index) {
      const card = $("<div>").addClass("food-card");

      $("<img>").addClass("food-image").attr("src", item.image)
        .attr("alt", item.name).appendTo(card);
      $("<h3>").addClass("food-name").text(item.name).appendTo(card);
      $("<p>").addClass("food-description").text(item.description).appendTo(card);
      $("<p>").addClass("food-cost")
        .text("Estimated cost: $" + item.estimatedCost.toFixed(2)).appendTo(card);

      card.hide().appendTo(container);

      // Reveal food cards at one-second intervals.
      timers.push(setTimeout(() => card.fadeIn(500), 1000 * (index + 1)));
    });

    container.data("foodTimers", timers);

    $("<p>").addClass("food-total")
      .text("Estimated snack total: $" + result.estimatedTotal.toFixed(2))
      .appendTo(container);

    container.fadeIn();
  }

  // Connect food recommendations to the movie selection page.
  $(function () {
    if (!$("#movie-form").length || !$("#food-recommendations").length) return;

    function collectMovieNightPlan() {
      const selectedMovies = $("#movie-results .movie-card.selected")
        .map(function () {
          const card = $(this);
          const genreText = card.find("p").filter(function () {
            return $(this).text().startsWith("Genres:");
          }).first().text();

          return {
            id: Number(card.attr("data-movie-id")),
            title: card.find("h3").first().text(),
            genres: genreText.replace(/^Genres:\s*/, "").split(",")
              .map(genre => genre.trim())
              .filter(genre => genre && genre !== "N/A"),
            runtime: Number(card.attr("data-runtime")) || 0,
          };
        }).get();

      const totalRuntime = selectedMovies.reduce((total, movie) => total + movie.runtime, 0);

      // Matching movie.js: a 30-minute break per 240 minutes of movies.
      const plannedBreaks = [];
      for (let i = 0; i < Math.floor(totalRuntime / 240); i++) {
        plannedBreaks.push("Break " + (i + 1) + ": 30 minutes");
      }

      return {
        people: Number($("#people").val()),
        eventType: $("#event-type").val(),
        budget: Number($("#budget").val()),
        dietaryRestrictions: $("#dietary-restrictions").val(),
        selectedMovies, plannedBreaks,
      };
    }

    function updateFoodRecommendations() {
      const plan = collectMovieNightPlan();
      const container = $("#food-recommendations");

      if (!plan.selectedMovies.length) {
        clearFoodTimers(container);
        container.empty().text("Select a movie to see snack suggestions.").show();
        return;
      }

      if (!$("#movie-form")[0].checkValidity()) {
        clearFoodTimers(container);
        container.empty().text("Complete the event details first.").show();
        return;
      }

      const result = getFoodRecommendation({
        genre: plan.selectedMovies.flatMap(movie => movie.genres),
        people: plan.people,
        budget: plan.budget,
        dietaryRestrictions: plan.dietaryRestrictions,
        eventType: plan.eventType,
      });

      renderFoodRecommendation(result, "#food-recommendations");
    }

    // Update recommendations after movie selection.
    $(document).on("click", "#movie-results .select-movie-btn, #submit-genres-btn",
      updateFoodRecommendations);

    $(document).on("submit", "#movie-form", updateFoodRecommendations);
    $("#movie-form").on("change", updateFoodRecommendations);

    // Save the complete plan before opening the summary page.
    $("#summary-btn").on("click", function (event) {
      if (!$("#movie-form")[0].reportValidity()) {
        event.preventDefault();
        return;
      }

      const plan = collectMovieNightPlan();

      if (!plan.selectedMovies.length) {
        event.preventDefault();
        alert("Please select at least one movie.");
        return;
      }

      const toMinutes = function (value) {
        const [hours, minutes] = value.split(":").map(Number);
        return hours * 60 + minutes;
      };

      const start = toMinutes($("#start_time").val());
      let end = toMinutes($("#end_time").val());
      if (end < start) end += 24 * 60;

      const runtime = plan.selectedMovies.reduce((total, movie) => total + movie.runtime, 0);

      if (end <= start || runtime + plan.plannedBreaks.length * 30 > end - start) {
        event.preventDefault();
        alert("The movies and breaks exceed the available time.");
        return;
      }

      try {
        localStorage.setItem("movieNightPlan", JSON.stringify(plan));
      } catch (error) {
        event.preventDefault();
        console.error("Could not save movie night plan:", error);
        alert("Could not save the movie night plan.");
      }
    });

    updateFoodRecommendations();
  });

  window.MovieNightFood = {
    getFoodRecommendation,
    preloadFoodImages,
    renderFoodRecommendation,
  };
})(jQuery);
