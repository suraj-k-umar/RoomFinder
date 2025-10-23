// Express import karo
const express = require('express');
const app = express();

// Body parsing ke liye middleware use karo
app.use(express.json());

// Example route - test karne ke liye
app.get('/', (req, res) => {
    res.send('Hello World!');
});

// Server start karo port 3000 par
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
});
