export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');
  
  const TM_KEY = 'pLOeuGq2JL05uEGrZG7DuGWu6sh2OnMz';
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const future = new Date();
  future.setDate(future.getDate() + 30);
  
  const fromStr = yesterday.toISOString().replace(/\.\d{3}Z$/, 'Z');
  const toStr = future.toISOString().replace(/\.\d{3}Z$/, 'Z');

  try {
    // Hit multiple pages and segments to get as many events as possible
    const calls = [
      // Page 1 - onsales music
      `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${TM_KEY}&countryCode=US&classificationName=music&onsaleStartDateTime=${fromStr}&onsaleEndDateTime=${toStr}&size=200&page=0&sort=onSaleStartDate,asc`,
      // Page 2 - onsales music  
      `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${TM_KEY}&countryCode=US&classificationName=music&onsaleStartDateTime=${fromStr}&onsaleEndDateTime=${toStr}&size=200&page=1&sort=onSaleStartDate,asc`,
      // Page 3
      `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${TM_KEY}&countryCode=US&classificationName=music&onsaleStartDateTime=${fromStr}&onsaleEndDateTime=${toStr}&size=200&page=2&sort=onSaleStartDate,asc`,
      // Canada too
      `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${TM_KEY}&countryCode=CA&classificationName=music&onsaleStartDateTime=${fromStr}&onsaleEndDateTime=${toStr}&size=200&page=0&sort=onSaleStartDate,asc`,
      // Sports
      `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${TM_KEY}&countryCode=US&classificationName=sports&onsaleStartDateTime=${fromStr}&onsaleEndDateTime=${toStr}&size=200&page=0&sort=onSaleStartDate,asc`,
      // Arts & Theater
      `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${TM_KEY}&countryCode=US&classificationName=arts&onsaleStartDateTime=${fromStr}&onsaleEndDateTime=${toStr}&size=200&page=0&sort=onSaleStartDate,asc`,
    ];

    const results = await Promise.allSettled(calls.map(url => fetch(url).then(r => r.json())));
    
    const seen = new Set();
    const allEvents = [];
    
    results.forEach(result => {
      if (result.status === 'fulfilled') {
        const events = result.value._embedded?.events || [];
        events.forEach(e => {
          if (!seen.has(e.id)) {
            seen.add(e.id);
            allEvents.push(e);
          }
        });
      }
    });

    // Sort by onsale date
    allEvents.sort((a, b) => {
      const aDate = a.sales?.public?.startDateTime || a.dates?.start?.localDate || '';
      const bDate = b.sales?.public?.startDateTime || b.dates?.start?.localDate || '';
      return aDate.localeCompare(bDate);
    });

    res.status(200).json({ 
      _embedded: { events: allEvents },
      page: { totalElements: allEvents.length }
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
