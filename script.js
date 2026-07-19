async function fetchCrimeNews() {

    const response = await fetch(
        'http://localhost:3000/crime-news'
    );

    const data = await response.json();

    console.log(data);
}

fetchCrimeNews();