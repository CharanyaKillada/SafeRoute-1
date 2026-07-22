// ==========================================
// CALCULATE NEWS RISK
// ==========================================

async function calculateNewsRisk(source, midpoint, destination){

    try{

        const response = await fetch(

`http://localhost:3000/crime-news?source=${encodeURIComponent(source)}&midpoint=${encodeURIComponent(midpoint)}&destination=${encodeURIComponent(destination)}`

        );

        const data = await response.json();

        let risk = 10;

        if(data.articles){

            data.articles.forEach(article=>{

                const title =
                article.title.toLowerCase();

                if(

                    title.includes("crime") ||

                    title.includes("murder") ||

                    title.includes("attack") ||

                    title.includes("robbery")

                ){

                    risk += 25;

                }

                if(

                    title.includes("accident") ||

                    title.includes("crash")

                ){

                    risk += 15;

                }

                if(

                    title.includes("traffic") ||

                    title.includes("jam")

                ){

                    risk += 10;

                }

            });

        }

        if(risk > 100){

            risk = 100;

        }

        return risk;

    }

    catch(error){

        console.log(error);

        return 30;

    }

}