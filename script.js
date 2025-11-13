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
    .then(cityData => {
      const { lat, lon } = cityData.coord;
      return fetch(`https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lon}&exclude=minutely,hourly,alerts&units=metric&lang=fr&appid=a57cd3d5b0d27be07485abcb6ac09406`)
        .then(res => res.json())
        .then(oneCallData => displayWeather(cityData, oneCallData));
    })
        .catch(error => {
            console.error(error);
            alert("Erreur réseau !");
        });
}
function displayWeather(data1, data2){
    let temp =document.getElementById("temperature");
    temp.textContent =  Math.round(data1.main.temp) + "°C" ;
    document.getElementById("weather-icon").textContent = getWeatherEmoji(data1.weather[0].main);
    document.getElementById("nom-ville").textContent = data1.name;
    document.getElementById("humidity").textContent = "Humidité : " + data1.main.humidity + "%";
    document.getElementById("vent").textContent = "Vent :" + data1.wind.speed + "m/s";
    let sunrise = new Date(data1.sys.sunrise * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    let sunset = new Date(data1.sys.sunset * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    document.getElementById("sunrise").textContent = sunrise;
    document.getElementById("sunset").textContent = sunset;
    document.getElementById("feels_like").textcontent = data2.current.feels_like;
    document.getElementById("temp-today").textContent = data2.daily.temp.min + "°/" + data2.daily.temp.max + "°";
    document.getElementById("UV_index").textContent = data2.uvi;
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