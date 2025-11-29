let btnSearch = document.getElementById("search");
let btnLocation = document.getElementById("geolocation");
let btnClear = document.getElementById("clear-btn");
//recherche en utilisant le nom de la ville saisie dans input ville
btnSearch.addEventListener("click", () =>{
    let ville = document.getElementById("ville").value.trim();
    if(ville){
        fetchWeatherByCity(ville);
    }else{
        document.getElementById("erreurVille").textContent = "veuiller entrer une ville !";
    }
});
//chargement de l'historique au debut
window.onload = () =>{
  loadHistory();
};
//multi-ville
function deleteFromHistory(index){//supprimer une ville de l'historique
  let history = JSON.parse(localStorage.getItem("history")) || [];
  history.splice(index,1);//supprimer la ville par index
  localStorage.setItem("history", JSON.stringify(history));//met à jour le localStorage
  displayHistory();//réaffiche la liste
}
function displayHistory(){//afficher l'historique des villes
  let history = JSON.parse(localStorage.getItem("history")) || [];
  let historyList = document.getElementById("history");
  historyList.innerHTML="";//Effacer l'affichage actuel
  history.forEach((ville, index) => {
    let li = document.createElement("li");//element <li>
    li.className = "history-item";//pour manipuler en css
    let villebtn = document.createElement("span");//nom du ville cliquable
    villebtn.className = "ville_historique"
    villebtn.textContent = ville;
    villebtn.addEventListener("click", () =>{// Quand on clique → relance la météo de cette ville
      fetchWeatherByCity(ville);
    });
    let supprimerbtn = document.createElement("button");
    supprimerbtn.innerHTML = "✖";
    supprimerbtn.className = "supprime_ville"
    supprimerbtn.addEventListener("click", (e) =>{
      e.stopPropagation();//eviter de supprimer la ville par clickant sur le nom de la ville
      deleteFromHistory(index);
    });
    li.appendChild(villebtn);//ajout des elements dans <li>
    li.appendChild(supprimerbtn);
    historyList.appendChild(li);//ajout dans la liste
  });
}
//sauvegarder dans l'historique
function saveToHistory(ville){
  let history = JSON.parse(localStorage.getItem("history")) || [];
  //eviter les redoublements
  if(!history.includes(ville)){
    history.push(ville);
    localStorage.setItem("history",JSON.stringify(history));
    displayHistory();
  }
}
function loadHistory() {//charger l'historique
    displayHistory();
}
//bouton pour effacer l'historique
btnClear.addEventListener("click", () => {
  localStorage.removeItem("history");//effacer du localStorage 
  displayHistory();//reaficher l'histrorique
});

//recherche en utilisant la  geolocalisation
btnLocation.addEventListener("click", () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {//recuperation latitude / longitude
                let lat = position.coords.latitude;
                let lon = position.coords.longitude;
                fetchWeatherByLocation(lat, lon);
            },
            (error) => {
                alert("Impossible d’obtenir votre position.");
                console.error(error);
            }
        );
    } else {
        alert("La géolocalisation n’est pas supportée par ce navigateur.");
    }
});
//fetch les donner de la meteo en utilisant le nom du ville 
function fetchWeatherByCity(ville) {
    fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(ville)}&appid=a57cd3d5b0d27be07485abcb6ac09406&units=metric&lang=fr`)
        .then(res => {
            if (!res.ok) throw new Error("Ville non trouvée !");
            return res.json();
        })
        .then(data => {
          displayWeather(data);//afficher météo du jour
          saveToHistory(data.name);//sauvegarder dans l'historique
          //récupération du forecast 5 jours
          fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(ville)}&appid=a57cd3d5b0d27be07485abcb6ac09406&units=metric&lang=fr`)
            .then(res => res.json())
            .then(forecastData => displayForecast(forecastData))
            .catch(err => console.error("Erreur forecast:", err));
        })
        .catch(error => {
            console.error(error);
            alert(error.message);
        });
}
//fetch les donner de la meteo en utilisant les coordonnées de la ville
function fetchWeatherByLocation(lat, lon) {
    fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=a57cd3d5b0d27be07485abcb6ac09406&units=metric&lang=fr`)
        .then(res => res.json())
        .then(data => {
          displayWeather(data);
          saveToHistory(data.name); 
         // Fetch 5-day forecast for the same city
        fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=a57cd3d5b0d27be07485abcb6ac09406&units=metric&lang=fr`)
          .then(res => res.json())
          .then(forecastData => displayForecast(forecastData))
          .catch(err => console.error("Erreur forecast:", err));
        })
        .catch(error => {
            console.error(error);
            alert("Erreur lors de la récupération de la météo.");
        });
}
function displayWeather(data) {//affichage du météo actuelle
    document.getElementById("temperature").textContent = Math.round(data.main.temp) + "°C";
    document.getElementById("weather-icon").innerHTML = getWeatherEmoji(data.weather[0].main);
    document.getElementById("nom-ville").textContent = data.name;
    document.getElementById("feels_like").textContent = " Ressentie : " + Math.round(data.main.feels_like) + "°C";
    document.getElementById("humidity").textContent =  Math.round(data.main.humidity) + "%";
    document.getElementById("vent").textContent = Math.round(data.wind.speed) + " m/s";
    document.getElementById("pressure").textContent =  data.main.pressure + " hPa";
    let sunrise = new Date(data.sys.sunrise * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});//convertion en heure locale
    let sunset = new Date(data.sys.sunset * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    document.getElementById("sunrise").textContent = sunrise;
    document.getElementById("sunset").textContent = sunset;
    document.getElementById("visibility").textContent = getVisibilityDescription(data.visibility);
    // Use temp_min / temp_max from current weather (approximate)
    document.getElementById("temp-today").textContent =
        Math.round(data.main.temp_min) + "° / " + Math.round(data.main.temp_max) + "°";
     backgroundDisplay(data.weather[0].main);//changer l'arrier-plan selon météo
}
function getVisibilityDescription(visibility) {//pour decrire la visibilité
    if (visibility >= 10000) return "Clair";
    if (visibility >= 4000) return "Léger brouillard";
    if (visibility >= 2000) return "Brouillard";
    if (visibility >= 1000) return "Fort brouillard";
    return "Très faible visibilité";
}
// icone de la météo
function getWeatherEmoji(main){ 
  switch(main.toLowerCase()){
    case "clear": return "☀️"; 
    case "clouds": return "☁️"; 
    case "rain": return "🌧️"; 
    case "drizzle": return "🌦️"; 
    case "thunderstorm": return "⛈️"; 
    case "snow": return "❄️"; 
    case "mist": return "🌫️"; 
    default: return " "; 
  } 
}
//fonction pour changer l'arriere plan selon le météo
function backgroundDisplay(main){
  let imageUrl = ""; // default background
  switch (main.toLowerCase()) {
    case "clear":
      imageUrl = "url('https://wallpapercave.com/wp/wp6680526.jpg')";
      break;
    case "clouds":
      imageUrl = "url('https://www.publicdomainpictures.net/pictures/310000/velka/clouds-background-1566746796w5H.jpg')";
      break;
    case "rain":
      imageUrl = "url('https://img.freepik.com/premium-photo/downpour-overlay-abstract-rain-storm_198067-401018.jpg')";
      break;
    case "drizzle":
      imageUrl = "url('https://wallpapercave.com/wp/wp8260484.jpg')";
      break;
    case "thunderstorm":
      imageUrl = "url('https://cdn.wallpapersafari.com/79/81/IbwhC9.jpg')";
      break;
    case "snow":
      imageUrl = "url('https://wallpapercave.com/wp/uZno9e5.jpg')";
      break;
    case "mist":
    case "fog":
      imageUrl = "url('https://wallpapercave.com/wp/wp10878796.jpg')";
      break;
    default:
      imageUrl = "";
      break;
  }
  document.body.style.backgroundImage = imageUrl;
  if (imageUrl !== "") {
    document.body.classList.add("has-bg");
  } else {
    document.body.classList.remove("has-bg");
  }
}
function getDailyForecast(forecastData){//extraire 5 jours unique à partir du forecast
  const daily = {}; //creer un objet vide pour stocker forecast pour chaque jour une seule fois
  forecastData.list.forEach(item =>{
    const date = item.dt_txt.split(" ")[0];// pour obtenir la date du jour "YYYY-MM-DD"
    if(!daily[date]){
      daily[date]={
        date: date,
        temp_min: item.main.temp_min,
        temp_max: item.main.temp_max,
        weather: item.weather[0]
      };
    }else{
      daily[date].temp_min = Math.min(daily[date].temp_min, item.main.temp_min);
      daily[date].temp_max = Math.max(daily[date].temp_max, item.main.temp_max);
    }
  });
  return Object.values(daily).slice(0,5); //5 premier jour reponce exemple pour chaque jour{ temp_min: 10, temp_max: 18, weather: { main: "Clouds", icon: "04d" } },
}
function displayForecast(forecast){//affichage des 5 jours de prévision
  const contenaire= document.getElementById("forecast");
  contenaire.innerHTML="";
  const daily=getDailyForecast(forecast);
  daily.forEach(day =>{
    const date=new Date(day.date).toLocaleDateString('fr-Fr',{weekday:'short',day:'numeric',month:'short'});
    const tempMin = Math.round(day.temp_min);
    const tempMax = Math.round(day.temp_max);
    const icon = getWeatherEmoji(day.weather.main);
    const ligne = document.createElement("div");//conteneur d'un jour
    ligne.className = "ligne";
    //structure de la ligne
    ligne.innerHTML = `<p>${date} <strong>${icon}</strong> <strong>${tempMax}°/${tempMin}°</strong></p>`;
    contenaire.appendChild(ligne);
  });
}