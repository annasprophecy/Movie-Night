//movie.js

// handle form submission and query construction
$(function () {
    $("#submit-btn").on("click", function () { //submit button for movie form (this is before genre form submission)
        $("#movie-form").submit();
        createGenreForms($("#people").val());
    });

    //create query components (genre(s), time, release date, rating)
    $("#movie-form").on("submit", function (event) { //movie form submission event
        event.preventDefault();
        
        let people = $("#people").val(); //number of people (text box input)
        let releaseDate = $("#release-date").val(); //release date (text box for dates only or some sort of slider idk)
        let time = $("#end_time").val() - $("#start_time").val(); //time (calculated from START and END time inputs)
    });

    //change movie release date format to YYYY-MM-DD for TMDB API query
    function formatReleaseDate(date) {
        let formattedDate = new Date(date);
        let year = formattedDate.getFullYear();
        let month = (formattedDate.getMonth() + 1).toString().padStart(2, '0');
        let day = formattedDate.getDate().toString().padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
    //create genre form for each person
    function createGenreForms(people) {
        for (let i = 0; i < people; i++) {
        let genreForm = $("#genre-form-template").html(); //need genre form template
        $("#genre-forms").append(genreForm); //append genre form to genre-forms div
        }
    };

    //gather genre selections on genre form submit from each person, deleting duplicates
    let genreSelections = [];

    $("#genre-btn").on("click", function () {
        $('#genre-form').submit();
        movieSelections = []; //reset movie selections on genre form submit
        fetchMovies(); //call fetchMovies function
    });

    $("#genre-form").on("submit", function (event) {
        event.preventDefault();
        //genre function
        let genre = $("#genre").val().trim().toLowerCase();
        let genreId = {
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

        if (!genreSelections.includes(genreId[genre])) {
            genreSelections.push(genreId[genre]);
        }; 
    });

//create query to get movies from TMDB API based on genre selections, time, release date, and rating
//limit movies to 10 results, sorted by popularity, and display them on the movie selection page with preloaded movie posters.

const API_KEY = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI5NGRlNzRiZjE3MTY1MDU4ZWQ1NDM4Y2U5ZDVlZjRlNiIsIm5iZiI6MTc5NDY5MjU0MS41MDgsInN1YiI6IjZhZjhkNWJkMTU1OGJkM2I2NjZlMDAxMSIsInNjb3BlcyI6WyJhcGxfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.yKTaMuIK2xQv46JiiybHZwLWJO1hS_o9ZwFeSCARU48";
const BASE_URL = 'https://api.themoviedb.org/3/discover/movie';

async function fetchMovies() {
  const params = new URLSearchParams({
    with_genres: genreSelections.join(','), // join selected genres with commas
    primary_release_date,gte: formatReleaseDate($("#release-date").val()),
    primary_release_date,lte: formatReleaseDate($("#release-date").val()),
    video_duration: $("#time").val(), // minutes
    sort_by: 'popularity.desc', //popularity descending

    await: fetch(`${BASE_URL}?${params}`)
    .then(res => res.json())
    .then(data => {
        data.results.forEach(movie => {
            createMovieCard(movie);
        });
        })
});

getmovieDetails(movie.id); //get movie details for each movie returned

//for each movie returned, create a card with the movie title, director, poster, genre, release date, and description and append it to the movie selection page
function getMovieDetails(movieId) {
  const detailsUrl = `https://api.themoviedb.org/3/movie/${movieId}?api_key=${API_KEY}`;

    fetch(detailsUrl)
    .then(res => res.json())
    .then(data => {
        console.log("Title:", data.title);
        console.log("Poster:", data.poster_path ? `https://image.tmdb.org/t/p/w500${data.poster_path}` : "No poster");
        console.log("Director:", data.credits?.director?.[0]?.name || "N/A"); // TMDB returns director in credits
        console.log("Genres:", data.genres.map(g => g.name).join(", "));
        console.log("Release Date:", data.release_date);
        console.log("Overview:", data.overview);
        console.log("Runtime:", data.runtime + " minutes");
  });
};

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

//save movie selection to local storage
//local storage for movie selection for summary page, so that the user can see their selected movies and the total time of the selected movies.
function saveMovieSelection() {
    const selectedMovies = [];
    $(".movie-card.selected").each(function() {
        selectedMovies.push($(this).data("movie-id"));
    });
    localStorage.setItem("selectedMovies", JSON.stringify(selectedMovies));
}

//click event for selecting a movie card, calculating the total time of selected movies. If the total time exceeds the remaining time, display an alert and do not allow the selection. 
// Update the remaining time display accordingly.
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
    $("#remaining-time").text(remainingTime - totalTime);
    if (remainingTime <= 0) {
        alert("You have no remaining time to select a movie.");
        $(".movie-card").off("click");
    }
    if (remainingTime > 0) {
        $(".movie-card").on("click", function () {
            $(this).toggleClass("selected");
            loadMoreMovies();
        });
};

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
        with_genres: $("#genre").val().join(','), // join selected genres with commas
        primary_release_date,gte: $("#release-date").val(),
        primary_release_date,lte: $("#release-date").val(),
        video_duration: $("#time").val(), // minutes
        sort_by: 'popularity.desc',
        page: currentPage + 1 // increment page number for pagination
    });
};

//remove saved movie from remove button click event
$(".remove-movie-btn").on("click", function () { 
    const movieId = $(this).closest(".movie-card").data("movie-id");
    let selectedMovies = JSON.parse(localStorage.getItem("selectedMovies")) || [];
    selectedMovies = selectedMovies.filter(id => id !== movieId);
    localStorage.setItem("selectedMovies", JSON.stringify(selectedMovies)); //local storage for selected movies
    $(this).closest(".movie-card").remove();
});
}}});