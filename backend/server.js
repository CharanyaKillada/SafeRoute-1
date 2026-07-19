require('dotenv').config();
console.log(process.env.NEWS_API_KEY);
const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();

app.use(cors());

app.get('/crime-news', async (req, res) => {

    try {

        const place = req.query.place || "india";

        console.log("Place:", place);

        console.log(
            "API KEY:",
            process.env.NEWS_API_KEY
        );

        const url =

`https://newsapi.org/v2/everything?q=${place}%20crime%20OR%20traffic%20OR%20accident&language=en&sortBy=publishedAt&apiKey=${process.env.NEWS_API_KEY}`;

        console.log("URL:", url);

        const response = await axios.get(url);

        console.log("SUCCESS");

        res.json(response.data);

    }

    catch(error) {

        console.log("FULL ERROR:");

        if(error.response){

            console.log(error.response.data);

        } else {

            console.log(error.message);
        }

        res.status(500).json({
            error: "Failed to fetch news"
        });
    }
});

app.listen(3000, () => {

    console.log("Server running on port 3000");
});