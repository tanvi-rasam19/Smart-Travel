const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const axios = require('axios');

const app = express();
const port = 3001;

app.use(cors());
app.use(bodyParser.json());

app.get('/', (req, res) => {
  res.send('Itinerary generation API is running 🚀');
});

app.post('/generate-itinerary', async (req, res) => {
  const { destination, days, budget, travelGroup } = req.body;

const prompt = `
You are a sustainable travel planner. Create a detailed, well-structured itinerary for a trip in India based on the preferences below.

Preferences:
- Destination: ${destination}
- Number of Days: ${days}
- Budget: ${budget}
- Travel Group: ${travelGroup}

Instructions:
1. The trip must be tailored specifically to the destination: ${destination}. Avoid generic or unrelated places.
2. Include day-wise plans with **Morning**, **Afternoon**, and **Evening** activities for each day.
3. Recommend eco-friendly experiences: local transport, community-based tourism, nature walks, public transport, cycling, sustainable stays, etc.
4. Suggest local cuisine and restaurants where applicable.
5. Include "**Eco Tips**" at the end of each day to encourage sustainable travel practices.
6. Use markdown for formatting and clarity.

Only return the final formatted itinerary. Do not include any explanations or meta-comments.
`;





  try {
    const response = await axios.post('http://localhost:11434/api/generate', {
      model: 'gemma:2b',
      prompt,
      stream: false
    });

    res.json({ itinerary: response.data.response });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: 'Failed to generate itinerary' });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
