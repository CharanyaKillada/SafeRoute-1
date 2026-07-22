let navigationInterval;
let selectedRouteType = "shortest";

let sourceLat;
let sourceLng;

let destinationLat;
let destinationLng;

let routingControl;
let liveMarker;

// ==========================
// MAP INITIALIZATION
// ==========================

const map = L.map('map').setView(
[17.6868,83.2185],
12
);

L.tileLayer(
'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
{
attribution:'SafeRoute AI'
}
).addTo(map);

// ==========================
// GET PLACE COORDINATES
// ==========================

async function getCoordinates(place){

const response =
await fetch(
`https://nominatim.openstreetmap.org/search?format=json&q=${place}`
);

const data =
await response.json();

if(data.length === 0){

alert("Place not found");

return null;
}

return {

lat:parseFloat(data[0].lat),

lng:parseFloat(data[0].lon)
};

}

// ==========================
// GENERATE ROUTES
// ==========================

async function generateRoutes(){

const source =
document.getElementById(
"source"
).value;

const destination =
document.getElementById(
"destination"
).value;

const sourceCoords =
await getCoordinates(source);

const destinationCoords =
await getCoordinates(destination);

if(!sourceCoords || !destinationCoords){

return;
}

sourceLat =
sourceCoords.lat;

sourceLng =
sourceCoords.lng;

destinationLat =
destinationCoords.lat;

destinationLng =
destinationCoords.lng;

// INITIAL ZOOM
map.flyTo(
[sourceLat, sourceLng],
14,
{
animate:true,
duration:1.5
}
);

// DEFAULT ROUTE
showShortestRoute();

}
async function getMidPointPlace(lat,lng){

    try{

        const response = await fetch(

`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`

        );

        const data = await response.json();

        return (

            data.address.city ||

            data.address.town ||

            data.address.village ||

            data.address.county ||

            ""

        );

    }

    catch(error){

        console.log(error);

        return "";

    }

}
// ==========================
// DRAW ROUTE
// ==========================

function drawRoute(type){

// REMOVE OLD ROUTE
if(routingControl){

try{

map.removeControl(
routingControl
);

}
catch(e){}
}

let color = "blue";

let waypoints = [

L.latLng(
sourceLat,
sourceLng
)
];

// MIDPOINT
let midLat =

(
sourceLat +
destinationLat
) / 2;

let midLng =

(
sourceLng +
destinationLng
) / 2;

// SAFEST ROUTE
const routes = {

    shortest: L.latLng(midLat, midLng),

    safe: L.latLng(midLat + 0.08, midLng - 0.06),

    balanced: L.latLng(midLat + 0.03, midLng - 0.03)

};

if(type !== "shortest"){

    waypoints.push(routes[type]);

}

// DESTINATION
waypoints.push(

L.latLng(
destinationLat,
destinationLng
)
);

// ROUTING CONTROL
routingControl =
L.Routing.control({

waypoints:waypoints,

routeWhileDragging:false,

addWaypoints:false,

draggableWaypoints:false,

fitSelectedRoutes:false,

show:false,

lineOptions:{
styles:[
{
color:color,
weight:6
}
]
},

createMarker:function(i,waypoint,n){

// SOURCE MARKER
if(i === 0){

if(!liveMarker){

liveMarker = L.marker(
waypoint.latLng,
{
icon:L.icon({

iconUrl:
'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',

shadowUrl:
'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',

iconSize:[25,41],

iconAnchor:[12,41]

})
}
);

liveMarker.addTo(map);

}

else{

liveMarker.setLatLng(
waypoint.latLng
);
}

return liveMarker;
}

// DESTINATION MARKER
else if(i === n - 1){

return L.marker(
waypoint.latLng,
{
draggable:false,

icon:L.icon({

iconUrl:
'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',

shadowUrl:
'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',

iconSize:[25,41],

iconAnchor:[12,41]

})
}
)
.bindPopup(
"🔴 Destination"
);
}

// HIDE MIDPOINT
return null;

}

}).addTo(map);

// ROUTE FOUND
routingControl.on(

'routesfound',

async function(e){

const route =
e.routes[0];

// DISTANCE
const distanceKm =

(
route.summary.totalDistance
/1000
).toFixed(2);

// TIME
let timeMin =

(
route.summary.totalTime
/60
);

// AI MULTIPLIER
if(type === "safe"){

timeMin *= 1.8;
}

else if(type === "balanced"){

timeMin *= 1.5;
}

else{

timeMin *= 1.3;
}

timeMin =
timeMin.toFixed(0);

// news based RISK
const source =
document.getElementById("source").value.trim();

const destination =
document.getElementById("destination").value.trim();

let riskLat = midLat;
let riskLng = midLng;

if(type === "safe"){

    riskLat = midLat + 0.08;
    riskLng = midLng - 0.06;

}
else if(type === "balanced"){

    riskLat = midLat + 0.03;
    riskLng = midLng - 0.03;

}

const midpoint =
await getMidPointPlace(
riskLat,
riskLng
);

console.log("Midpoint:", midpoint);

let risk =
await calculateNewsRisk(
source,
midpoint,
destination
);
const distance =
route.summary.totalDistance / 1000;

// Limit between 0 and 100
risk = Math.min(
    Math.max(Math.round(risk),0),
    100
);
const balancedScore =
(distance * 0.4) +
(risk * 0.6);
// SAFETY
const safety =
Math.max(0, 100 - risk);
// RISK TEXT
let riskText;

if(risk < 40){

    riskText = "SAFE";

}
else if(risk < 70){

    riskText = "MEDIUM RISK";

}
else{

    riskText = "HIGH RISK";

}
// UPDATE RESULT
document.getElementById("result").innerHTML = `

<h2>
${type.toUpperCase()} ROUTE
</h2>

<p>
📏 Distance:
${distanceKm} km
</p>

<p id="liveTime">
⏱ Time:
${timeMin} mins
</p>

<p>
🛡 AI Safety:
${safety}%
</p>

<p>
⚖️ Balanced Score:
${balancedScore.toFixed(2)}
</p>

<p>
🚨 Risk:
${riskText}
</p>

<h3>
📍 Remaining Distance:
<span id="liveDistance">
${distanceKm}
</span> km
</h3>

`;

}
);

// HIDE PANEL
setTimeout(()=>{

const panel =
document.querySelector(
'.leaflet-routing-container'
);

if(panel){

panel.style.display =
"none";
}

},500);

}

// ==========================
// ROUTE BUTTONS
// ==========================

function showShortestRoute(){

selectedRouteType = "shortest";

drawRoute("shortest");

}

function showSafestRoute(){

selectedRouteType = "safe";

drawRoute("safe");

}

function showBalancedRoute(){

selectedRouteType = "balanced";

drawRoute("balanced");

}

// ==========================
// START LIVE NAVIGATION
// ==========================

function startLiveTracking(){

if(!destinationLat || !destinationLng){

alert(
"Generate route first"
);

return;
}

if(!navigator.geolocation){

alert(
"Geolocation not supported"
);

return;
}

navigator.geolocation.watchPosition(

(position)=>{

sourceLat =
position.coords.latitude;

sourceLng =
position.coords.longitude;

// MOVE SOURCE MARKER
if(liveMarker){

liveMarker.setLatLng([
sourceLat,
sourceLng
]);
}

// INITIAL FOLLOW
map.flyTo(
[sourceLat,sourceLng],
15,
{
animate:true,
duration:1.5
}
);

// REDRAW ROUTE
drawRoute(
selectedRouteType || "shortest"
);

// START MOVEMENT
simulateMovement();

},

(error)=>{

console.log(error);

alert(
"Please allow location access"
);

},

{
enableHighAccuracy:true
}

);

}

// ==========================
// SIMULATE LIVE MOVEMENT
// ==========================

function simulateMovement(){

clearInterval(navigationInterval);

navigationInterval = setInterval(()=>{

// MOVE TOWARDS DESTINATION
sourceLat +=
(
destinationLat - sourceLat
) * 0.02;

sourceLng +=
(
destinationLng - sourceLng
) * 0.02;

// MOVE SOURCE MARKER
if(liveMarker){

liveMarker.setLatLng([
sourceLat,
sourceLng
]);

// SMOOTH FOLLOW
map.panTo(
[sourceLat, sourceLng],
{
animate:true,
duration:1
}
);

}

// REMOVE OLD ROUTE
if(routingControl){

try{

map.removeControl(
routingControl
);

}
catch(e){}
}

// REDRAW REMAINING ROUTE
drawRoute(
selectedRouteType || "shortest"
);

// REMAINING DISTANCE
let remaining =

calculateDistance(

sourceLat,
sourceLng,

destinationLat,
destinationLng

);

// DYNAMIC TIME
let remainingTime =

(
remaining / 40
) * 60;

// UPDATE DISTANCE
const distanceElement =

document.getElementById(
"liveDistance"
);

if(distanceElement){

distanceElement.innerHTML =
remaining;
}

// UPDATE TIME
const timeElement =

document.getElementById(
"liveTime"
);

if(timeElement){

timeElement.innerHTML =

`⏱ Time:
${remainingTime.toFixed(0)} mins`;
}

// DESTINATION REACHED
if(remaining < 0.2){

clearInterval(navigationInterval);

alert(
"Destination Reached"
);
}

},3000);

}

// ==========================
// DISTANCE FUNCTION
// ==========================

function calculateDistance(

lat1,
lon1,
lat2,
lon2

){

let R = 6371;

let dLat =

(
lat2-lat1
) * Math.PI/180;

let dLon =

(
lon2-lon1
) * Math.PI/180;

let a =

Math.sin(dLat/2)
*
Math.sin(dLat/2)

+

Math.cos(lat1*Math.PI/180)
*
Math.cos(lat2*Math.PI/180)

*

Math.sin(dLon/2)
*
Math.sin(dLon/2);

let c =

2 *
Math.atan2(

Math.sqrt(a),

Math.sqrt(1-a)
);

return (
R*c
).toFixed(2);

}

// ==========================
// SAVE CURRENT ROUTE
// ==========================

async function saveCurrentRoute() {

    const source = document.getElementById("source").value.trim();
    const destination = document.getElementById("destination").value.trim();

    if (source === "" || destination === "") {

        alert("Please enter source and destination.");

        return;
    }

    // Check whether user is logged in
    const user = firebase.auth().currentUser;

    if (!user) {

        alert("Please login first.");

        return;
    }
    try {

        await db.collection("savedRoutes").add({

            userId: user.uid,

            source: source,

            destination: destination,

            routeType: selectedRouteType,

            savedAt: new Date().toLocaleString()

        });

        alert("⭐ Route Saved Successfully!");

    }

    catch (error) {

        console.error(error);

        alert(error.message);

    }

}

// ==========================
// AUTO LOAD SAVED ROUTE
// ==========================

window.onload = async function(){

const source =
localStorage.getItem(
"selectedSource"
);

const destination =
localStorage.getItem(
"selectedDestination"
);

const type =
localStorage.getItem(
"selectedType"
);

if(source && destination){

document.getElementById(
"source"
).value = source;

document.getElementById(
"destination"
).value = destination;

await generateRoutes();

// AUTO SELECT ROUTE
if(type === "safe"){

showSafestRoute();
}

else if(type === "balanced"){

showBalancedRoute();
}

else{

showShortestRoute();
}

}

}
function loadSavedRoute(source, destination, routeType) {

    localStorage.setItem("selectedSource", source);
    localStorage.setItem("selectedDestination", destination);
    localStorage.setItem("selectedType", routeType);

    window.location.href = "routes.html";
}