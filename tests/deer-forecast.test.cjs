const test=require('node:test');
const assert=require('node:assert/strict');
const astronomy=require('../vendor/astronomy-engine-2.1.19.js');
const forecast=require('../field-deer-forecast.js');
const point={lat:40.628,lng:-76.388};

test('Tremont sun and lunar events agree with USNO for January 15 2026',()=>{
 const days=forecast.astronomy(astronomy,point,Date.parse('2026-01-15T12:00Z'));
 assert.equal(days.length,7);
 const [d]=days;
 // USNO https://aa.usno.navy.mil/api/rstt/oneday?date=2026-01-15&coords=40.628,-76.388&tz=-5
 const expected={sunrise:'15T12:27',sunset:'15T22:03',moonrise:'15T10:17',overhead:'15T14:37',moonset:'15T18:56',newMoon:'18T19:52'};
 for(const [key,time] of Object.entries(expected))assert(Math.abs(d[key]-Date.parse('2026-01-'+time+'Z'))<=60000,key);
 assert.equal(d.phase,'Waning crescent');
 assert.equal(d.illumination,9);
 assert.equal(d.underfoot.toISOString().slice(0,16),'2026-01-16T03:03');
 assert(d.hours.some(h=>h.window));
 assert(d.hours.some(h=>!h.window));
});

test('forecast uses Eastern DST boundaries and represents absent events',()=>{
 const [spring]=forecast.astronomy(astronomy,point,Date.parse('2026-03-08T12:00Z'));
 const [fall]=forecast.astronomy(astronomy,point,Date.parse('2026-11-01T12:00Z'));
 assert.equal(spring.hours.length,23);
 assert.equal(fall.hours.length,25);
 assert.equal(spring.moonrise,null);
 assert.equal(spring.start,Date.parse('2026-03-08T05:00Z'));
 assert.equal(fall.start,Date.parse('2026-11-01T04:00Z'));
});

test('NWS wind gusts honor grid validity and convert km/h to mph',()=>{
 const series=[{validTime:'2026-01-15T12:00Z/PT2H',value:32.18688}];
 assert.equal(forecast.gustAt(series,Date.parse('2026-01-15T13:00Z')),'20 mph');
 assert.equal(forecast.gustAt(series,Date.parse('2026-01-15T14:00Z')),'Unavailable');
});

test('Open-Meteo fallback preserves provider, hourly values and validated units',async()=>{
 const time=Math.floor(Date.now()/1000);
 const data={hourly_units:{temperature_2m:'°F',wind_speed_10m:'mp/h',wind_gusts_10m:'mp/h',
  wind_direction_10m:'°',precipitation_probability:'%'},
 hourly:{time:[time],temperature_2m:[42],wind_speed_10m:[8],wind_direction_10m:[270],
  wind_gusts_10m:[15],precipitation_probability:[30],weather_code:[61]}};
 const result=await forecast.fallbackWeather('40.6280,-76.3880',undefined,async query=>{
  assert.equal(query.get('forecast_days'),'7');
  assert.equal(query.get('timeformat'),'unixtime');
  return data;
 },()=> 'Light rain');
 assert.equal(result.source,'Open-Meteo');
 assert.equal(result.periods[0].gustMph,15);
 assert.equal(result.periods[0].probabilityOfPrecipitation.value,30);
 await assert.rejects(forecast.fallbackWeather('40.6280,-76.3880',undefined,async()=>({
  ...data,hourly_units:{...data.hourly_units,wind_speed_10m:'km/h'},
 }),()=> 'Light rain'),/units unavailable/);
});
