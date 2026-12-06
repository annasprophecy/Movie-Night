//edits

$(function () {
    //define movie form variables
    let people = 0; 
    //removed release date
    let startTime = 0;
    let endTime = 0;
    

    //define food recommendation variables
    let event_type;
    let snack_budget;
    let dietary_resrictions;

    //define evnet and remaining time
    let eventTime;
    let remainingTime;

    //submit movie form - gather form data
    $("#movie-form").on("submit", function (event) {
        event.preventDefault();

        let people = Number($("#people").val());
        const event_type = $("#event-type").val(); // FOR JP - new variable 
        const snack_budget = $("#budget").val(); //FOR JP - new variable
        const dietary_restrictions = $("#dietary-restrictions").val(); //FOR JP - new variable
        let startTime = $("#start_time").val();
        let endTime = $("#end_time").val();

        createGenreForm(people); //call genre form 
        
        //event time calculation
        eventTime = calcDiff($("#start_time").val(), $("#end_time").val());
        remainingTime = eventTime;
        $("#remaining-time").text(remainingTime);
    });

    //creates genre forms for # of people using template
    function createGenreForm(people) {
        $("#genre-forms").empty();

        const genreForm = $("#genre-form-template").html();
        for (let i = 0; i < people; i++) {
            $("#genre-forms").append(genreForm);
        }
    };

    //set genre selections (for multiple selections without duplicates)
    let genreSelections = [];

    //submit genre form
    $("#submit-genres-btn").on("click", async function () {
    try {
        await getMovieDetails();
    } catch (error) {
        console.error("Could not load movie suggestions:", error);
        $("#movie-results").text("Could not load movies. Please try again.");
    }
    });

    //get genre ids
    $("#genre-form").on("submit", function (){
        let genre = $("#genre").val().trim().toLowerCase();
        let genreID = {
            "action" : 28,
            "adventure" : 12,
            "animation" : 16,
            "comedy" : 35,
            "crime" : 80,
            "documentary" : 99,
            "drama" : 18,
            "fantasy" : 14,
            "horror" : 27,
            "romance" : 10749,
            "science fiction" : 878,
            "thriller" : 53
        };
        //push to genreSelections array
         if (!genreSelections.includes(genreID[genre])) {
            genreSelections.push(genreID[genre]);
        }; 
    });

    //fix times
    function timeToMinutes(time) {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
    }

    

    //updated calcDiff
    function calcDiff(startTime, endTime) {
        const toMinutes = time => {
            const [hours, minutes] = time.split(":").map(Number);
            return hours * 60 + minutes;
        };

        const start = toMinutes(startTime);
        let end = toMinutes(endTime);
        if (end < start) end += 24 * 60;

        return end - start;
    }

    //API Key Encryption - FIX THIS
    function encryptData(data, key) {
    return API_KEY_JS.AES.encrypt(data, key).toString();
    }

    function decryptData(encryptedData, key) {
    return API_KEY_JS.AES.decrypt(encryptedData, key).toString(API_KEY_JS.enc.Utf8);
    }

    const API_KEY = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI5NGRlNzRiZjE3MTY1MDU4ZWQ1NDM4Y2U5ZDVlZjRlNiIsIm5iZiI6MTc5NDY5MjU0MS41MDgsInN1YiI6IjZhZjhkNWJkMTU1OGJkM2I2NjZlMDAxMSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.yKTaMuIK2xQv46JiiybHZwLWJO1hS_o9ZwFeSCARU48";
    const encrypted = encryptData(API_KEY, "your-secure-encryption-key");

    localStorage.setItem("api_key_encrypted", encrypted);

    const BASE_URL = `https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}`

    //new query code
    async function getMovieDetails() {
        const genreIds = {
            action: 28,
            adventure: 12,
            animation: 16,
            comedy: 35,
            crime: 80,
            documentary: 99,
            drama: 18,
            fantasy: 14,
            horror: 27,
            romance: 10749,
            "science fiction": 878,
            thriller: 53
        };

        //write selected genres for query
        const selectedGenres = $(".genre-form select")
            .map(function () {
            return genreIds[$(this).val().trim().toLowerCase()];
            })
            .get()
            .filter(Number.isInteger);

        //create search params for movie search
        const params = new URLSearchParams({
            with_genres: [...new Set(selectedGenres)].join(","),
            sort_by: "popularity.desc",
            page: "1"
        });

        if (eventTime > 0) {
            params.set("with_runtime.lte", String(eventTime));
        }
        //query
        const headers = {
            accept: "application/json",
            Authorization: `Bearer ${API_KEY}`
        };

        const discoveryResponse = await fetch(
            `https://api.themoviedb.org/3/discover/movie?${params}`,
            { headers }
        );

        if (!discoveryResponse.ok) {
            throw new Error(`TMDB movie search failed: ${discoveryResponse.status}`);
        }
        //get query data
        const discoveryData = await discoveryResponse.json();
        $("#movie-results").empty();

        for (const result of (discoveryData.results || []).slice(0, 10)) {
            const detailsUrl = new URL(
                `https://api.themoviedb.org/3/movie/${result.id}`
            );
            detailsUrl.searchParams.set("append_to_response", "credits");

            const detailsResponse = await fetch(detailsUrl, { headers });

            if (!detailsResponse.ok) {
                throw new Error(
                    `TMDB details request failed for movie ${result.id}: ${detailsResponse.status}`
                );
            }

            createMovieCard(await detailsResponse.json());
        }
    }
    
    //create movie card using query
    function createMovieCard(movie) {
        const title = movie.title || "Untitled movie";
        const director =
            movie.credits?.crew?.find(person => person.job === "Director")?.name
            || "N/A";
        const genres = Array.isArray(movie.genres)
            ? movie.genres.map(genre => genre.name).join(", ")
            : "N/A";

        const card = $("<div>")
            .addClass("movie-card")
            .attr("data-movie-id", movie.id)
            .attr("data-runtime", movie.runtime || 0);

        if (movie.poster_path) {
            $("<img>")
                .attr("src", `https://image.tmdb.org/t/p/w500${movie.poster_path}`)
                .attr("alt", `${title} poster`)
                .appendTo(card);
        }

        $("<h3>").text(title).appendTo(card);
        $("<p>").text(`Director: ${director}`).appendTo(card);
        $("<p>").text(`Genres: ${genres}`).appendTo(card);
        $("<p>").text(`Release Date: ${movie.release_date || "N/A"}`).appendTo(card);
        $("<p>").text(movie.overview || "No overview available.").appendTo(card);
        $("<p>").text(`Runtime: ${movie.runtime ? `${movie.runtime} minutes` : "N/A"}`).appendTo(card);
        $("<button>").addClass("select-movie-btn").attr("type", "button").text("Select").appendTo(card);

        $("#movie-results").append(card);
    };

    //update to top 10 movies to not overfill page (movies are queried by popularity)
    for (const result of data.results.slice(0, 10)) {
        const details = getMovieDetails(result.id);
        createMovieCard(details);
    };

    //save movie selections
    function saveMovieSelection() {
        const selectedMovies = [];
        $(".movie-card.selected").each(function() {
            selectedMovies.push($(this).data("movie-id"));
        });
        localStorage.setItem("selectedMovies", JSON.stringify(selectedMovies));
    };

    //new select/deselect button logic 
    $("#movie-results").on("click", ".select-movie-btn", function () {
        const card = $(this).closest(".movie-card");
        const isSelected = !card.hasClass("selected");

        card.toggleClass("selected", isSelected);
        $(this).text(isSelected ? "Deselect" : "Select");
        saveMovieSelection();
    });

    //set total time of selected movies to ensure selections don't go over time set in movie form
    let totalTime = 0;
    
    //updated remaining time logic
    function getSelectedRuntime() {
        return $(".movie-card.selected").toArray().reduce((total, card) => {
            return total + (Number($(card).attr("data-runtime")) || 0);
        }, 0);
    }

    function getBreakBuffer(runtime) {
        return Math.floor(runtime / 240) * 30;
    }

    function updateRemainingTimeDisplay() {
        const runtime = getSelectedRuntime();
        remainingTime = Math.max(0, eventTime - runtime - getBreakBuffer(runtime));
        $("#remaining-time").text(remainingTime);
    }

    $("#movie-results").on("click", ".select-movie-btn", function () {
        const card = $(this).closest(".movie-card");
        const selecting = !card.hasClass("selected");

        if (selecting) {
            const proposedRuntime =
                getSelectedRuntime() + (Number(card.attr("data-runtime")) || 0);

            if (proposedRuntime + getBreakBuffer(proposedRuntime) > eventTime) {
                alert("The selected movies and required breaks exceed the available time.");
                return;
            }
        }

        card.toggleClass("selected", selecting);
        $(this).text(selecting ? "Deselect" : "Select");
        updateRemainingTimeDisplay();
        saveMovieSelection();
    });
    //

    //Load more movies if needed, using Load More button
    $("#load-more-btn").on("click", function () {
        loadMoreMoviesIfNeeded(); 
    });

    //load more movies if needed, using Load More button
    function loadMoreMovies() {
        $("#load-more-btn").on("click", function () { //load more button somewhere on movie selection page
            if (remainingTime > 0) {
                fetchMoreMovies();
            } else {
                alert("You have no remaining time to select a movie.");
            }
        });
    };

    //fetch more movies
    function fetchMoreMovies() {
        const params = new URLSearchParams({
            with_genres: genreSelections.join(','), // join selected genres with commas
            //removed release date
            video_duration: eventTime, // minutes
            sort_by: 'popularity.desc', //popularity descending
            });  
        getMovieDetails(movie.id); //get movie details for each movie returned 
    };

    //remove saved movie for remove button click event
    $(".remove-movie-btn").on("click", function () { 
        const movieId = $(this).closest(".movie-card").data("movie-id");
        let selectedMovies = JSON.parse(localStorage.getItem("selectedMovies")) || [];
        selectedMovies = selectedMovies.filter(id => id !== movieId);
        localStorage.setItem("selectedMovies", JSON.stringify(selectedMovies)); //local storage for selected movies
        $(this).closest(".movie-card").removeClass("selected");
    });
});