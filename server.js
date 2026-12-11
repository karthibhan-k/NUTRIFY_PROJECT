const app = require('./app');
const connectDb = require('./config/db');
require('dotenv').config();

const startServer = async () => {
    await connectDb();
    const port = process.env.PORT || process.env.port || 3335;
    app.listen(port, () => {
        console.log(`Server is running on port ${port}`)
    });
}

startServer().catch((error) => {
    console.error("Server startup failed:", error);
    process.exit(1);
});
