//edits

$(function () {
    //TMDB only has 20 movies per page return in a GET query. logic with pages is adjusted for this.

    //define page result variables for query
    //newly added for load more button function
    let nextDiscoveryPage = 1;
    let pendingResults = [];
    let totalDiscoveryPages = Infinity;
    let isLoadingBatch = false;

    const BATCH_SIZE = 10; //load 10 at a time
    const MAX_MOVIES = 40; //set so that the page doesn't get too long


    //define movie form variables
    let people = 0; 
    //removed release date
    let startTime = 0;
    let endTime = 0;
    

    //define food recommendation variables - FOR JP
    let event_type;
    let snack_budget;
    let dietary_resrictions;

    //define event and remaining time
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

       // selects genre without having to hold down ctrl
        $("#genre-forms").on("mousedown", "select option", function(event) {
            event.preventDefault();

            $(this).prop("selected", !$(this).prop("selected"));
            $(this).parent().focus();

<<<<<<< HEAD
        if (!genreSelections.includes(genreId[genre])) {
            genreSelections.push(genreId[genre]);
        };
    });

//create query to get movies from TMDB API based on genre selections, time, release date, and rating
//limit movies to 10 results, sorted by popularity, and display them on the movie selection page with preloaded movie posters.

const Movie_KEY = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI5NGRlNzRiZjE3MTY1MDU4ZWQ1NDM4Y2U5ZDVlZjRlNiIsIm5iZiI6MTc5NDY5MjU0MS41MDgsInN1YiI6IjZhZjhkNWJkMTU1OGJkM2I2NjZlMDAxMSIsInNjb3BlcyI6WyJhcGxfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.yKTaMuIK2xQv46JiiybHZwLWJO1hS_o9ZwFeSCARU48";
const BASE_URL = 'https://api.themoviedb.org/3/discover/movie';

const params = new URLSearchParams({
  with_genres: $("#genre").val().join(','), 
  primary_release_date,gte: $("#release-date").val(), //redo dates
  primary_release_date,lte: $("#release-date").val(), //redo dates
  video_duration: $("#time").val(), // minutes
  sort_by: 'popularity.desc'
});

fetch(`${BASE_URL}?${params}`)
  .then(res => res.json())
  .then(data => {
    data.results.forEach(movie => {
      console.log(`${movie.title} — ${movie.overview}`);
    });
  })
  .catch(err => console.error(err));

//for each movie returned, create a card with the movie title, director, poster, genre, release date, and description and append it to the movie selection page
function getMovieDetails(movieId) {
  const detailsUrl = `https://api.themoviedb.org/3/movie/${movieId}?api_key=${Movie_KEY}`;

    fetch(detailsUrl)
    .then(res => res.json())
    .then(data => { //log movies into console before cards
        console.log("Title:", data.title);
        console.log("Poster:", data.poster_path ? `https://image.tmdb.org/t/p/w500${data.poster_path}` : "No poster");
        console.log("Director:", data.credits?.director?.[0]?.name || "N/A"); // TMDB returns director in credits
        console.log("Genres:", data.genres.map(g => g.name).join(", "));
        console.log("Release Date:", data.release_date);
        console.log("Overview:", data.overview);
        console.log("Runtime:", data.runtime + " minutes");
  });
};

//save movie selection to local storage
function saveMovieSelection() {
    const selectedMovies = [];
    $(".movie-card.selected").each(function() { //create CSS to deferientiate selected movie cards from unselected movie cards (or move them to top of the list?)
        selectedMovies.push($(this).data("movie-id"));
    });
    localStorage.setItem("selectedMovies", JSON.stringify(selectedMovies));
}

//write movie details into a movie card and append it to the movie.html (selection page) with preloaded movie posters 
function createMovieCard(movie) {
    const card = $(`
        <div class="movie-card" data-movie-id="${movie.id}">
            <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="${movie.title} poster">
            <h3>${movie.title}</h3>
            <p>Director: ${movie.director}</p>
            <p>Genres: ${movie.genres.join(', ')}</p>
            <p>Release Date: ${movie.release_date}</p>
            <p>${movie.overview}</p>
            <button class="select-movie-btn">Select</button>
        </div>
    `);
    $("#movie-results").append(card); // Append the card to the movie results container 
};

//click event for selecting a movie card, calculating the total time of selected movies. If the total time exceeds the remaining time, display an alert and do not allow the selection. 
// Update the remaining time display accordingly.

// summary card for movie selections - selected movie cards should be displayed in the summary card with same information. 
// On the summary card there should be no option to deselect movie.
$(".movie-card").on("click", function () {
    $(this).toggleClass("selected");
    // Calculate total time of selected movies
    let totalTime = 0;
    $(".movie-card.selected").each(function() {
        const movieId = $(this).data("movie-id");
        // Assuming you have a way to get the duration of each movie
        // For example, you might have stored it in the data attribute or fetched it
        totalTime += $(this).data("video-duration") || 0;
    });
    updateRemainingTimeDisplay();
    
});

//Load more movies if needed, using Load More button
$("#load-more-btn").on("click", function () {
    loadMoreMoviesIfNeeded(); 
});
 

//if remaining time is greater than 0, allow the user to select a movie. 
// If the remaining time is 0 or less, display an alert and do not allow the selection.
function updateRemainingTimeDisplay() {
    $("#remaining-time").text(remainingTime - totalTime); //have a total time display somewhere on the movie selection page
    if (remainingTime <= 0) {
        alert("You have no remaining time to select a movie."); //leave space for a message to display
        $(".movie-card").off("click");
    }
    if (remainingTime > 0) {
        $(".movie-card").on("click", function () {
            $(this).toggleClass("selected");
            loadMoreMovies();
=======
>>>>>>> 407d56be8ec1ba7f2ca72e9fbb34df15bf9d60ad
        });
        
    //fix times
    function timeToMinutes(time) {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
    }

<<<<<<< HEAD
//load more movies if needed, using Load More button
function loadMoreMovies() {
    $("#load-more-btn").on("click", function () { //load more button somewhere on movie selection page (top right?)
        if (remainingTime > 0) {
            fetchMoreMovies();
        } else {
            alert("You have no remaining time to select a movie.");
=======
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

    //API KEY and BASE_URL for query
    const API_KEY = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI5NGRlNzRiZjE3MTY1MDU4ZWQ1NDM4Y2U5ZDVlZjRlNiIsIm5iZiI6MTc5NDY5MjU0MS41MDgsInN1YiI6IjZhZjhkNWJkMTU1OGJkM2I2NjZlMDAxMSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.yKTaMuIK2xQv46JiiybHZwLWJO1hS_o9ZwFeSCARU48";
    const BASE_URL = `https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}`

    //new query code & handles genre collection
    async function getMovieDetails() {
        const genreIds = {
            action: 28, adventure: 12, animation: 16, comedy: 35,
            crime: 80, documentary: 99, drama: 18, fantasy: 14,
            horror: 27, romance: 10749, "science fiction": 878,
            thriller: 53
        };

        const selectedGenres = $(".genre-form select")
            .map(function () {
                return $(this).val() || [];
            })
            .get()
            .map(genre => genreIds[genre])
            .filter(Number.isInteger);

        const headers = {
            accept: "application/json",
            Authorization: `Bearer ${API_KEY}`
        };

        while (
            pendingResults.length < BATCH_SIZE &&
            nextDiscoveryPage <= totalDiscoveryPages
        ) {
            const params = new URLSearchParams({
                with_genres: [...new Set(selectedGenres)].join(","),
                sort_by: "popularity.desc",
                page: String(nextDiscoveryPage)
            });

            if (eventTime > 0) {
                params.set("with_runtime.lte", String(eventTime));
            }

            const response = await fetch(
                `https://api.themoviedb.org/3/discover/movie?${params}`,
                { headers }
            );

            if (!response.ok) {
                throw new Error(`TMDB search failed: ${response.status}`);
            }

            const data = await response.json();
            totalDiscoveryPages = Number(data.total_pages) || 0;
            nextDiscoveryPage += 1;
            pendingResults.push(...(data.results || []));
>>>>>>> 407d56be8ec1ba7f2ca72e9fbb34df15bf9d60ad
        }

<<<<<<< HEAD
//fetch more movies
function fetchMoreMovies() {
    const params = new URLSearchParams({
        with_genres: $("#genre").val().join(','), // join selected genres with commas
        primary_release_date,gte: $("#release-date").val(), //redo dates
        primary_release_date,lte: $("#release-date").val(), //redo dates
        video_duration: $("#time").val(), // minutes
        sort_by: 'popularity.desc',
        page: currentPage + 1 // increment page number for pagination (html formatting)
    });
};
=======
        //ensures that movie.card amount doesn't go over 40 
        const cardCount = $("#movie-results .movie-card").length;
        const batch = pendingResults.splice(
            0,
            Math.min(BATCH_SIZE, MAX_MOVIES - cardCount)
        );
>>>>>>> 407d56be8ec1ba7f2ca72e9fbb34df15bf9d60ad

        for (const result of batch) {
            const detailsUrl = new URL(
                `https://api.themoviedb.org/3/movie/${result.id}`
            );
            detailsUrl.searchParams.set("append_to_response", "credits");

            const detailsResponse = await fetch(detailsUrl, { headers });

            if (!detailsResponse.ok) {
                throw new Error(`TMDB details failed: ${detailsResponse.status}`);
            }

            createMovieCard(await detailsResponse.json());
        }
    }

    //runMovieBatch query so that it works for inital query and load more query
    async function runMovieBatch(reset = false) {
        if (isLoadingBatch) return;

        if (reset) {
            nextDiscoveryPage = 1;
            pendingResults = [];
            totalDiscoveryPages = Infinity;
            $("#movie-results").empty();
        }

        isLoadingBatch = true;
        $("#load-more-btn").prop("disabled", true);

        try {
            await getMovieDetails(); // append after the current movie cards
        } catch (error) {
            console.error("Could not load movie suggestions:", error);
            alert("Could not load movies. Please try again.");
        } finally {
            isLoadingBatch = false;

            const cardCount = $("#movie-results .movie-card").length;
            const hasMoreResults =
                pendingResults.length > 0 ||
                nextDiscoveryPage <= totalDiscoveryPages;

            $("#load-more-btn").prop( //so that load more doesn't work if card count is at max amount
                "disabled",
                cardCount >= MAX_MOVIES || !hasMoreResults
            );
        }
    }

    //added in new button click functions for submit genre and load more to 
    // part of updating the load more function query
    $("#submit-genres-btn").on("click", function () {

        if(!$("#movie-form")[0].reportValidity()) {
            return;
        }

        // makes sure genres forms generate
        const genreForms =$(".genre-form").toArray();

        if (genreForms.length === 0) {
            alert("Please load the genre forms first.")
            return;
        }
        
        // each person selects at least one genre

        for(const form of genreForms) {
            if (!form.reportValidity()) {
                return;
            }
        }
        runMovieBatch(true);
    });

    $("#load-more-btn").on("click", function () {
        runMovieBatch(false);
    });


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
        $("<p>").addClass("movie-description").text(movie.overview || "No overview available.").appendTo(card);
        $("<p>").text(`Runtime: ${movie.runtime ? `${movie.runtime} minutes` : "N/A"}`).appendTo(card);
        $("<button>").addClass("select-movie-btn").attr("type", "button").text("Select").appendTo(card);

        $("#movie-results").append(card);
    };

    //save movie selections
    function saveMovieSelection() {
        const selectedMovies = [];
        $(".movie-card.selected").each(function() {
            selectedMovies.push($(this).data("movie-id"));
        });
        localStorage.setItem("selectedMovies", JSON.stringify(selectedMovies)); //here is the local storage for selected movies - JP
    };


    //set total time of selected movies to ensure selections don't go over time set in movie form
    let totalTime = 0;
    
    //updated remaining time logic
    function getSelectedRuntime() {
        return $(".movie-card.selected").toArray().reduce((total, card) => {
            return total + (Number($(card).attr("data-runtime")) || 0);
        }, 0);
    }

    //to accommadate for times of recommended breaks - JP
    function getBreakBuffer(runtime) {
        return Math.floor(runtime / 240) * 30;
    }

    //ensure movie selection doesn't go over remaining time
    function updateRemainingTimeDisplay() {
        const runtime = getSelectedRuntime();
        remainingTime = Math.max(0, eventTime - runtime - getBreakBuffer(runtime));
        $("#remaining-time").text(remainingTime);
    }

    //selecting/deselecting movie
    $("#movie-results").on("click", ".select-movie-btn", function () {
        const card = $(this).closest(".movie-card");
        const selecting = !card.hasClass("selected");

        if (selecting) {
            const proposedRuntime =
                getSelectedRuntime() + (Number(card.attr("data-runtime")) || 0);
            const proposedTotal =
                proposedRuntime + getBreakBuffer(proposedRuntime);

            if (proposedTotal > eventTime) {
                alert("Movie selection goes over event time.");
                return;
            }
        };

        card.toggleClass("selected", selecting);
        $(this).text(selecting ? "Deselect" : "Select");

        updateRemainingTimeDisplay();
        saveMovieSelection();
    });
});