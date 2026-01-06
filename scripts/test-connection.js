// Using native fetch in Node.js

const DATASET_ID = 'parking-meters';
const API_BASE = 'https://opendata.vancouver.ca/api/explore/v2.1/catalog/datasets';

async function testConnection() {
  console.log(`Testing connection to Vancouver Open Data API...`);
  console.log(`Dataset: ${DATASET_ID}`);

  const url = `${API_BASE}/${DATASET_ID}/records?limit=5`;

  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('Successfully connected!');
    console.log(`Total count: ${data.total_count}`);
    console.log('Sample data (first record):');
    console.log(JSON.stringify(data.results[0], null, 2));

  } catch (error) {
    console.error('Connection failed:', error);
  }
}

testConnection();
