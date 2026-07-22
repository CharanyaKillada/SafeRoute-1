require('dotenv').config();

const express = require('express');

const axios = require('axios');

const cors = require('cors');

const app = express();

app.use(cors());

app.get('/crime-news', async (req,res)=>{

    try{

        const source =
        req.query.source || "";

        const midpoint =
        req.query.midpoint || "";

        const destination =
        req.query.destination || "";

        const query =

`${source} ${midpoint} ${destination} crime traffic accident`;

        console.log("Search Query:",query);

        const url =

`https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&language=en&sortBy=publishedAt&apiKey=${process.env.NEWS_API_KEY}`;

        const response =
        await axios.get(url);

        console.log(

            "Articles Found:",

            response.data.articles.length

        );

        response.data.articles.forEach(article=>{

            console.log(article.title);

        });

        res.json(response.data);

    }

    catch(error){

        console.log(error.message);

        res.status(500).json({

            error:"Failed to fetch news"

        });

    }

});

app.listen(3000,()=>{

    console.log(

        "Server running on port 3000"

    );

});