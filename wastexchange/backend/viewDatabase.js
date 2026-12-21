const http = require('http');

console.log('\n========================================================');
console.log('       ResourceX Database Inspection Script (Node CLI)  ');
console.log('========================================================\n');

// Query API endpoint for database listings
http.get('http://localhost:5000/api/marketplace', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      console.log(`📦 WASTE LISTINGS COLLECTION (${json.count || 0} records):`);
      console.table((json.data || []).map(item => ({
        ID: item._id,
        Title: item.title,
        Category: item.wasteType,
        Quantity: `${item.quantity} ${item.unit}`,
        Price: `₹${item.askingPrice}`,
        Status: item.status,
        Seller: item.seller?.name || 'Seller Unit'
      })));
    } catch (e) {
      console.error('Error parsing listings', e);
    }

    // Next query auctions
    fetchAuctions();
  });
}).on('error', (err) => {
  console.error('Error connecting to backend API:', err.message);
});

function fetchAuctions() {
  http.get('http://localhost:5000/api/auctions', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      try {
        const json = JSON.parse(data);
        console.log(`\n🔨 MACHINERY AUCTIONS COLLECTION (${json.count || 0} records):`);
        console.table((json.data || []).map(item => ({
          ID: item._id,
          Machine: item.machineName,
          Condition: item.condition,
          ReservePrice: `₹${item.reservePrice?.toLocaleString()}`,
          CurrentBid: `₹${(item.currentHighestBid || 0)?.toLocaleString()}`,
          Status: item.status
        })));
      } catch (e) {
        console.error('Error parsing auctions', e);
      }
      console.log('\n========================================================\n');
    });
  });
}
