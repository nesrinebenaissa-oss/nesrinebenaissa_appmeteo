let btnSearch = document.getElementById("search");
btnSearch.addEventListener("click", () =>{
    let ville = document.getElementById("ville").value.trim();
    if(ville){
        fetchWeatherByCity(ville);
    }else{
        document.getElementById("erreurVille").textContent = "veuiller entrer une ville !";
    }
});
function fetchWeatherByCity(ville) {
    fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(ville)}&appid=a57cd3d5b0d27be07485abcb6ac09406&units=metric&lang=fr`)
        .then(res => {
            if (!res.ok) throw new Error("Ville non trouvée !");
            return res.json();
        })
        .then(data => displayWeather(data))
        .catch(error => {
            console.error(error);
            alert(error.message);
        });
}
function displayWeather(data) {
    document.getElementById("temperature").textContent = Math.round(data.main.temp) + "°C";
    document.getElementById("weather-icon").textContent = getWeatherEmoji(data.weather[0].main);
    document.getElementById("nom-ville").textContent = data.name;
    document.getElementById("humidity").textContent = "Humidité : " + Math.round(data.main.humidity) + "%";
    document.getElementById("vent").textContent = "Vent : " + Math.round(data.wind.speed) + " m/s";

    let sunrise = new Date(data.sys.sunrise * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    let sunset = new Date(data.sys.sunset * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    document.getElementById("sunrise").textContent = sunrise;
    document.getElementById("sunset").textContent = sunset;
    document.getElementById("visibility").textContent = getVisibilityDescription(data.visibility);
    // Use temp_min / temp_max from current weather (approximate)
    document.getElementById("temp-today").textContent =
        Math.round(data.main.temp_min) + "° / " + Math.round(data.main.temp_max) + "°";
}
function getVisibilityDescription(visibility) {
    if (visibility >= 10000) return "Clair";
    if (visibility >= 4000) return "Léger brouillard";
    if (visibility >= 2000) return "Brouillard";
    if (visibility >= 1000) return "Fort brouillard";
    return "Très faible visibilité";
}
function getWeatherEmoji(main){
  switch(main.toLowerCase()){
    case "clear": return "☀️";
    case "clouds": return "☁️";
    case "rain": return "🌧️";
    case "drizzle": return "🌦️";
    case "thunderstorm": return "⛈️";
    case "snow": return "❄️";
    case "mist": return "🌫️";
    default: return "🌍";
  }
}
//fonction pour changer l'arriere plan selon le météo
function backgroundDisplay(main){
    let imageUrl = ""; // default background

    switch(main.toLowerCase()){
        case "clear":
            imageUrl = "url('images/clear.jpg')";
            break;
        case "clouds":
            imageUrl = "url('images/clouds.jpg')";
            break;
        case "rain":
            imageUrl = "url('images/rain.jpg')";
            break;
        case "drizzle":
            imageUrl = "url('images/drizzle.jpg')";
            break;
        case "thunderstorm":
            imageUrl = "url('images/thunderstorm.jpg')";
            break;
        case "snow":
            imageUrl = "url('images/snow.jpg')";
            break;
        case "mist":
        case "fog":
            imageUrl = "url('images/mist.jpg')";
            break;
        default:
            imageUrl = "url('images/default.jpg')";
    }

    document.body.style.backgroundImage = imageUrl;
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundRepeat = "no-repeat";
    document.body.style.backgroundPosition = "center";
}