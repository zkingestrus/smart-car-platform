# Smart Car Web - Backend

This is the backend for the Smart Car Web project, built with Node.js and Express.

## Setup

1.  **Install Dependencies**
    
    ```bash
    npm install
    ```

2.  **Environment Variables**
    
    Create a `.env` file in the `backend` root directory and add the following variables. Replace the placeholder values with your actual MySQL database credentials.
    
    ```
    DB_HOST=localhost
    DB_USER=your_mysql_user
    DB_PASSWORD=your_mysql_password
    DB_NAME=smart_car_db
    PORT=8080
    JWT_SECRET=your_jwt_secret_key
    ```

3.  **Database Setup**
    
    Make sure you have MySQL server running. Connect to your MySQL instance and create the database:
    
    ```sql
    CREATE DATABASE smart_car_db;
    ```
    
    The application will create the necessary tables when it starts up (this feature will be implemented later).

## Running the application

```bash
node server.js
```

The server will start on `http://localhost:8080`. 