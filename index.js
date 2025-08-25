const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bodyParser = require('body-parser');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const conversations = new Map();

// Response object
const responses = {
  greetings: [
    "Hey, how’s it going?",
    "Hi there! What’s up?",
    "Hello! Glad to chat with you.",
    "Hey! How can I help today?"
  ],
  howAreYou: [
    "I’m doing great, thanks! How are you?",
    "All good here, how about you?",
    "I’m fine, always ready to chat! What about you?"
  ],
  name: [
    "You can just call me your AI buddy. What should I call you?"
  ],
  weather: [
    "I can’t check real-time weather, but a quick peek at a weather app should help!"
  ],
  jokes: [
    "Why don’t skeletons fight each other? Because they don’t have the guts!",
    "Why was the math book sad? It had too many problems!",
    "Why did the computer go to the doctor? Because it caught a virus!",
    "I tried to catch fog yesterday… Mist!"
  ],
  help: [
    "Of course! You can ask me questions, request a joke, or just chat casually. What do you feel like talking about?"
  ],
  default: [
    (msg) => `Hmm, interesting thought: "${msg}". Tell me more!`,
    (msg) => `That’s cool! You mentioned "${msg}". Want to dive deeper?`,
    (msg) => `Thanks for sharing that! "${msg}" sounds like a good topic to explore.`,
    (msg) => `I like where you’re going with "${msg}". What made you think of that?`,
    (msg) => `So, about "${msg}"... what’s your take on it?`
  ]
};

// Function to generate AI response
const generateAIResponse = async (message, context = []) => {
  await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));

  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
    return responses.greetings[Math.floor(Math.random() * responses.greetings.length)];
  }

  if (lowerMessage.includes('how are you')) {
    return responses.howAreYou[Math.floor(Math.random() * responses.howAreYou.length)];
  }

  if (lowerMessage.includes('what') && lowerMessage.includes('your name')) {
    return responses.name[0];
  }

  if (lowerMessage.includes('weather')) {
    return responses.weather[0];
  }

  if (lowerMessage.includes('joke') || lowerMessage.includes('funny')) {
    return responses.jokes[Math.floor(Math.random() * responses.jokes.length)];
  }

  if (lowerMessage.includes('help')) {
    return responses.help[0];
  }

  // default responses use message interpolation
  const defaultList = responses.default;
  return defaultList[Math.floor(Math.random() * defaultList.length)](message);
};

app.post('/chat', async (req, res) => {
  try {
    const { message, conversationId = 'default', context = [] } = req.body;
    if (!message || message.trim().length === 0) {
      return res.status(400).json({ 
        error: 'Message is required and cannot be empty' 
      });
    }
    let conversationContext = conversations.get(conversationId) || [];
    if (context && context.length > 0) {
      conversationContext = context;
    }
    conversationContext.push({ role: 'user', content: message.trim() });
    const aiResponse = await generateAIResponse(message.trim(), conversationContext);
    conversationContext.push({ role: 'assistant', content: aiResponse });
    conversations.set(conversationId, conversationContext.slice(-20));
    res.json({ 
      response: aiResponse,
      conversationId,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Something went wrong while processing your request'
    });
  }
});

app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

app.get('/conversation/:id', (req, res) => {
  const { id } = req.params;
  const conversation = conversations.get(id) || [];
  res.json({ conversationId: id, messages: conversation });
});

app.delete('/conversation/:id', (req, res) => {
  const { id } = req.params;
  conversations.delete(id);
  res.json({ message: `Conversation ${id} cleared` });
});

app.use((error, req, res, next) => {
  res.status(500).json({ 
    error: 'Internal server error',
    message: 'An unexpected error occurred'
  });
});

app.use((req, res) => {
  res.status(404).json({ 
    error: 'Not found',
    message: 'The requested endpoint does not exist'
  });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
