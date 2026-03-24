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
    const url = `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${TM_KEY}&countryCode=US&classificationName=music&onsaleStartDateTime=${fromStr}&onsaleEndDateTime=${toStr}&size=200&sort=onSaleStartDate,asc`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
