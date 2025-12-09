const axios = require('axios');

const PISTON_API_URL = 'https://emkc.org/api/v2/piston';

async function verifyPiston() {
    console.log('🔍 Checking Piston API Connectivity...');

    try {
        // 1. Check Runtimes
        console.log('1️⃣  Fetching available runtimes...');
        const runtimesRes = await axios.get(`${PISTON_API_URL}/runtimes`);
        const runtimes = runtimesRes.data;
        console.log(`✅ Success! Found ${runtimes.length} runtimes available.`);

        // Log a few common ones to verify
        const common = ['javascript', 'python', 'java', 'go'];
        const available = runtimes.filter(r => common.includes(r.language));
        console.log('   Confirmed support for:', available.map(r => `${r.language} v${r.version}`).join(', '));

        // 2. Test Execution (JavaScript)
        console.log('\n2️⃣  Testing simple code execution (JavaScript)...');
        const jsCode = 'console.log("Hello from Piston!");';

        const execRes = await axios.post(`${PISTON_API_URL}/execute`, {
            language: 'javascript',
            version: '*',
            files: [{ content: jsCode }]
        });

        const output = execRes.data.run.output;

        if (output.trim() === 'Hello from Piston!') {
            console.log('✅ Execution successful!');
            console.log('   Output:', output.trim());
        } else {
            console.warn('⚠️  Execution finished but output was unexpected.');
            console.log('   Expected: "Hello from Piston!"');
            console.log('   Actual:', output);
        }

        console.log('\n🎉 Piston API is fully operational and ready for the verification platform.');

    } catch (error) {
        console.error('\n❌ Piston API Verification Failed!');
        if (error.response) {
            console.error(`   Status: ${error.response.status}`);
            console.error('   Data:', error.response.data);
        } else {
            console.error('   Error:', error.message);
        }
        console.log('\nPlease check your internet connection. Piston is a public API and requires internet access.');
    }
}

verifyPiston();
