const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const headers = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36' };

const cache = {};
const CACHE_DURATION = 1000 * 60 * 60;

async function fetchWithCache(url, key) {
    if (cache[key] && (Date.now() - cache[key].timestamp < CACHE_DURATION)) return cache[key].data;
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    const response = await axios.get(proxyUrl, { headers });
    cache[key] = { data: response.data.results, timestamp: Date.now() };
    return response.data.results;
}

app.get('/api/movies/popular', async (req, res) => {
    const url = `${TMDB_BASE_URL}/movie/popular?api_key=${process.env.TMDB_API_KEY}&language=en-US&page=1`;
    res.json(await fetchWithCache(url, 'movies-popular'));
});

app.get('/api/tv/popular', async (req, res) => {
    const url = `${TMDB_BASE_URL}/tv/popular?api_key=${process.env.TMDB_API_KEY}&language=en-US&page=1`;
    res.json(await fetchWithCache(url, 'tv-popular'));
});

app.get('/api/movies/genre/:id', async (req, res) => {
    const url = `${TMDB_BASE_URL}/discover/movie?api_key=${process.env.TMDB_API_KEY}&with_genres=${req.params.id}&page=1`;
    res.json(await fetchWithCache(url, `genre-${req.params.id}`));
});

app.get('/api/movies/search', async (req, res) => {
    const url = `${TMDB_BASE_URL}/search/multi?api_key=${process.env.TMDB_API_KEY}&query=${encodeURIComponent(req.query.q)}&page=1`;
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    const response = await axios.get(proxyUrl, { headers });
    const filtered = response.data.results.filter(i => i.media_type === 'movie' || i.media_type === 'tv');
    res.json(filtered);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Running on port ${PORT}`));