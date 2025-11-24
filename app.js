    
const API_KEY = 'ff17cc523dfb1fb92485202178e5433a';
const API_BASE = 'https://api.openweathermap.org/data/2.5';
let currentWeatherData = null;

window.addEventListener('DOMContentLoaded', ()=>{searchWeather('New York');updateDateTime();setInterval(updateDateTime,1000);});
document.getElementById('cityInput').addEventListener('keypress',(e)=>{if(e.key==='Enter') searchWeather();});

function updateDateTime(){
    const now = new Date();
    document.getElementById('heroDate').textContent = now.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
    document.getElementById('heroTime').textContent = now.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
}

async function searchWeather(defaultCity){
    const city = defaultCity || document.getElementById('cityInput').value.trim();
    if(!city){alert('Please enter a city name');return;}
    try{
        const weatherRes = await fetch(`${API_BASE}/weather?q=${city}&appid=${API_KEY}&units=metric`);
        if(!weatherRes.ok){throw new Error('City not found');}
        const weatherData = await weatherRes.json();
        currentWeatherData = weatherData;
        const forecastRes = await fetch(`${API_BASE}/forecast?q=${city}&appid=${API_KEY}&units=metric`);
        const forecastData = await forecastRes.json();
        updateUI(weatherData,forecastData);
        updateBackground(weatherData);
    }catch(error){alert('Error: '+error.message+'. Please check city name and API key.');console.error(error);}
}

function updateUI(weather,forecast){
    document.getElementById('cityInput').value=`${weather.name}, ${weather.sys.country}`;
    document.getElementById('heroLocation').textContent=`${weather.name}, ${weather.sys.country}`;
    document.getElementById('mainTemp').textContent=Math.round(weather.main.temp);
    document.getElementById('tempRange').textContent=`High ${Math.round(weather.main.temp_max)}° • Low ${Math.round(weather.main.temp_min)}°`;
    document.getElementById('weatherCondition').textContent=capitalizeWords(weather.weather[0].description);
    document.getElementById('humidity').textContent=weather.main.humidity;
    document.getElementById('windSpeed').textContent=Math.round(weather.wind.speed*3.6);
    document.getElementById('windDir').textContent=getWindDirection(weather.wind.deg);
    document.getElementById('clouds').textContent=weather.clouds.all;
    document.getElementById('feelsLike').textContent=Math.round(weather.main.feels_like);
    const weatherMain=weather.weather[0].main;
    const weatherDesc=weather.weather[0].description;
    document.getElementById('heroTitle').textContent=getWeatherTitle(weatherMain,weatherDesc);
    document.getElementById('heroDesc').textContent=`Experience ${weatherDesc} with ambient temperatures around ${Math.round(weather.main.temp)}°C. Winds: ${getWindDirection(weather.wind.deg)} at ${Math.round(weather.wind.speed*3.6)} km/h, Humidity: ${weather.main.humidity}%, Clouds: ${weather.clouds.all}%.`;
    updateAirQuality(weather);
    updateTemperatureGraph(forecast);
    updateBottomCurve(forecast);
}

function getWeatherTitle(main,desc){const titles={'Clear':'Clear Skies Ahead','Clouds':'Cloudy Atmosphere','Rain':'Rainfall in Progress','Drizzle':'Light Drizzle','Thunderstorm':'Thunderstorm Warning','Snow':'Snowfall Conditions','Mist':'Misty Conditions','Fog':'Foggy Weather'};return titles[main]||capitalizeWords(desc);}
function updateAirQuality(weather){
    const status=document.getElementById('airQualityStatus');
    if(weather.main.humidity<60 && weather.wind.speed>3 && weather.clouds.all<50){status.innerHTML='<span class="text-green-300 text-xs font-light">Excellent - Optimal Air Quality</span>';status.className='px-3 py-2 rounded-lg bg-green-500/20 border border-green-400/30';}
    else if(weather.main.humidity>75 || weather.clouds.all>80){status.innerHTML='<span class="text-yellow-300 text-xs font-light">Moderate - Acceptable Conditions</span>';status.className='px-3 py-2 rounded-lg bg-yellow-500/20 border border-yellow-400/30';}
    else{status.innerHTML='<span class="text-blue-300 text-xs font-light">Good - Satisfactory Quality</span>';status.className='px-3 py-2 rounded-lg bg-blue-500/20 border border-blue-400/30';}
}
function updateBackground(weather){
    const bg=document.getElementById('weatherBg');
    const condition=weather.weather[0].main.toLowerCase();
    const isNight=weather.weather[0].icon.includes('n');
    const backgrounds={'clear':isNight?'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1920&q=80':'https://images.unsplash.com/photo-1601297183305-6df142704ea2?w=1920&q=80','clouds':'https://images.unsplash.com/photo-1536514498073-50e69d39c6cf?w=1920&q=80','rain':'https://images.unsplash.com/photo-1527482797697-8795b05a13fe?w=1920&q=80','drizzle':'https://images.unsplash.com/photo-1428908728789-d2de25dbd4e2?w=1920&q=80','thunderstorm':'https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?w=1920&q=80','snow':'https://images.unsplash.com/photo-1517299321609-52687d1bc55a?w=1920&q=80','mist':'https://images.unsplash.com/photo-1487621167305-5d248087c724?w=1920&q=80','fog':'https://images.unsplash.com/photo-1487621167305-5d248087c724?w=1920&q=80','haze':'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=1920&q=80'};
    bg.style.backgroundImage=`url(${backgrounds[condition]||backgrounds['clouds']}) `;
}
function updateTemperatureGraph(forecast){
    const temps=forecast.list.slice(0,8).map(f=>f.main.temp);
    const times=forecast.list.slice(0,8).map(f=>{const date=new Date(f.dt*1000);return date.getHours()+'h';});
    const maxTemp=Math.max(...temps);
    const minTemp=Math.min(...temps);
    const range=maxTemp-minTemp||1;
    let path='';
    temps.forEach((temp,i)=>{const x=(i/(temps.length-1))*300;const y=60-((temp-minTemp)/range)*45;path+=`${i===0?'M':'L'} ${x} ${y} `;});
    document.getElementById('graphPath').setAttribute('d',path);
    const labelsDiv=document.getElementById('graphLabels');
    labelsDiv.innerHTML=times.map((time,i)=>i%2===0?`<span>${time}</span>`:'<span></span>').join('');
}
function updateBottomCurve(forecast){
    let path='M 0,60 ';
    for(let i=0;i<=100;i++){const x=(i/100)*1000;const y=60+Math.sin(i*0.08)*25;path+=`L ${x},${y} `;}
    document.getElementById('bottomCurve').setAttribute('d',path);
    const cityTempsDiv=document.getElementById('cityTemps');
    const periods=['Morning','Afternoon','Evening'];
    const cities=forecast.list.slice(0,3).map((f,i)=>{const temp=Math.round(f.main.temp);return `<div class="text-center" style="text-shadow:0 2px 15px rgba(0,0,0,0.5);"><div class="text-2xl md:text-3xl font-extralight text-white mb-1">${temp}°</div><div class="text-xs md:text-sm text-white/70 font-light">${periods[i]}</div></div>`;});
    cityTempsDiv.innerHTML=cities.join('');
}
function getWindDirection(deg){const directions=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];return directions[Math.round(deg/22.5)%16];}
function capitalizeWords(str){return str.split(' ').map(word=>word.charAt(0).toUpperCase()+word.slice(1)).join(' ');}