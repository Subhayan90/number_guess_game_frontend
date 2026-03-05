document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const guessInput = document.getElementById('guessInput');
    const guessButton = document.getElementById('guessButton');
    const resetButton = document.getElementById('resetButton');
    const messageEl = document.getElementById('message');
    const livesEl = document.getElementById('lives');
    const correctNumberEl = document.getElementById('correct-number');

    // TODO: Enter your API URL here
    const API_URL = "http://localhost:8000/guess";

    const INITIAL_LIVES = 10;

    /**
     * Updates the UI based on the data from the API response.
     * @param {object} data - The JSON response from the API.
     */
    function updateUI(data) {
        messageEl.textContent = data.message;

        // Update lives if provided
        if (data.lives !== undefined) {
            livesEl.textContent = data.lives;
        }

        // Handle different game statuses
        switch (data.status) {
            case 'continue':
                messageEl.className = 'incorrect';
                break;
            case 'failure':
                messageEl.className = 'incorrect';
                if (data.random_number) {
                    correctNumberEl.textContent = `The correct number was: ${data.random_number}`;
                }
                // Disable game controls
                guessInput.disabled = true;
                guessButton.disabled = true;
                break;
            case 'success':
                messageEl.className = 'correct';
                // Also disable controls on a correct guess
                if (data.lives !== undefined) {
                    guessInput.disabled = true;
                    guessButton.disabled = true;
                }
                break;
            default:
                messageEl.className = '';
        }
    }

    /**
     * Handles the user's guess.
     */
    async function handleGuess() {
        const guess = guessInput.value;
        if (guess === '') {
            messageEl.textContent = 'Please enter a number.';
            messageEl.className = 'incorrect';
            return;
        }

        const guessAsInt = parseInt(guess, 10);

        // Add validation to ensure the input is a valid number before sending.
        if (isNaN(guessAsInt)) {
            messageEl.textContent = 'Please enter a valid number.';
            messageEl.className = 'incorrect';
            guessInput.value = '';
            return;
        }

        let data;
        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // The key should likely be 'guess' to match what the backend expects.
                body: JSON.stringify({ number: guessAsInt , restart: false , exit: false })
            });

            if (!response.ok) {
                // If the server returns a 4xx or 5xx error, display the error from the API.
                const errorData = await response.json().catch(() => ({ message: 'Bad Request' }));
                messageEl.textContent = `Error: ${errorData.message || response.statusText}`;
                messageEl.className = 'incorrect';
                return;
            }

            data = await response.json();
        } catch (error) {
            messageEl.textContent = 'Error connecting to server.';
            return;
        }

        updateUI(data);
        guessInput.value = '';
        guessInput.focus();
    }

    /**
     * Resets the game to its initial state.
     */
    async function handleReset() {
        let data;
        try {
            const response = await fetch(API_URL, {
                method: 'POST', // Adjust if your reset endpoint requires a different method or URL
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ restart: true })
            });

            data = await response.json();
        } catch (error) {
            return;
        }

        updateUI(data);

        // Reset UI elements
        livesEl.textContent = INITIAL_LIVES;
        correctNumberEl.textContent = '';
        guessInput.disabled = false;
        guessButton.disabled = false;
        guessInput.value = '';
        guessInput.focus();
    }

    // --- Event Listeners ---
    guessButton.addEventListener('click', handleGuess);
    resetButton.addEventListener('click', handleReset);
    guessInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleGuess();
        }
    });
});