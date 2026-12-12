const API_URL = 'http://localhost:3000/api/live';

export async function fetchLiveToken() {
    const response = await fetch(`${API_URL}/token`, {
        method: 'POST',
    });

    if (!response.ok) {
        throw new Error('Failed to fetch Gemini token');
    }

    const data = await response.json();

    return data.token;
}