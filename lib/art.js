// Sets the weather picture for the time of day in Myanmar as soon as the page starts, before app.js.
// A separate file, not inline: the site's Content-Security-Policy only allows scripts from this site.
(function(){var i=document.getElementById('wx-art0'),h=new Date(Date.now()+234e5).getUTCHours();if(i)i.src='img/'+(h>=5&&h<11?'bg-morning':h>=11&&h<17?'weather-bg-afternoon':'weather-bg-night')+'.webp'})();
