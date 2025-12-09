const axios = require('axios');

const PISTON_API_URL = 'https://emkc.org/api/v2/piston';

/**
 * Execute code using the Piston API
 * @param {string} language - The programming language
 * @param {string} version - The version of the language (optional, Piston handles default)
 * @param {Array} files - Array of objects with content
 * @returns {Promise<Object>} - The execution result
 */
const executeCode = async (language, version, files) => {
    try {
        if (!files || files.length === 0) {
            throw new Error('No files provided');
        }

        // Piston expects 'files' as an array of { name, content }
        const payload = {
            language,
            version: version || '*', // Use * for latest if not specified
            files
        };

        const response = await axios.post(`${PISTON_API_URL}/execute`, payload);
        return response.data;
    } catch (error) {
        console.error('Execution Error:', error.message);
        throw error;
    }
};

/**
 * Get supported runtimes from Piston
 */
const getRuntimes = async () => {
    try {
        const response = await axios.get(`${PISTON_API_URL}/runtimes`);
        return response.data;
    } catch (error) {
        console.error('Failed to fetch runtimes:', error.message);
        return [];
    }
}

module.exports = {
    executeCode,
    getRuntimes
};
