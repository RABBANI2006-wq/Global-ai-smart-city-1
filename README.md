# 🌍 Global AI Smart City Platform

### Real-Time Smart City Monitoring Using AI, Microservices and Live Data Visualization

## 📌 Overview

The **Global AI Smart City Platform** is a web-based application designed to monitor and visualize important smart city parameters across multiple cities worldwide. It provides a centralized dashboard where users can track traffic conditions, air quality, electricity grid load, public transportation performance, and temperature through continuously updated data.

The platform uses a microservices architecture to separate data management, AI-assisted conversations, and API communication. An interactive 3D-style rotating globe allows users to explore monitored cities, while the integrated City Assistant helps users understand current city conditions through natural-language questions.

## 🎯 Project Objectives

- Monitor important urban conditions across multiple cities.
- Display continuously updated city statistics through a centralized dashboard.
- Identify critical conditions related to air quality, traffic congestion, and electricity consumption.
- Provide an interactive geographical visualization of monitored cities.
- Enable users to ask questions about city conditions through an intelligent assistant.
- Improve data accessibility using caching and real-time communication.

## ✨ Key Features

- **Global City Monitoring:** Monitor nine cities, including Bengaluru, New York, London, Tokyo, Dubai, Singapore, Sydney, São Paulo, and Cape Town.
- **Real-Time Dashboard:** Automatically refresh city metrics every two seconds.
- **Interactive Globe:** Explore monitored cities using a rotating globe visualization.
- **Traffic Monitoring:** View traffic congestion levels for individual cities.
- **Air Quality Monitoring:** Track Air Quality Index (AQI) values and identify unhealthy conditions.
- **Energy Monitoring:** Observe electricity grid load across cities.
- **Public Transportation:** Monitor transportation on-time performance.
- **Temperature Tracking:** Display current simulated temperature readings.
- **Incident Detection:** Generate alerts for hazardous air quality, heavy traffic, and high electricity grid load.
- **AI City Assistant:** Ask questions about city conditions, traffic, air quality, energy consumption, and transportation.
- **Real-Time Communication:** Receive dashboard updates and incident notifications through Socket.IO.
- **Redis Caching:** Improve data retrieval using Redis with an in-memory fallback.
- **MongoDB Integration:** Store and retrieve incident records when MongoDB is available.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3 |
| Build Tool | Vite |
| Backend | Node.js, Express.js |
| Architecture | Microservices Architecture |
| Real-Time Communication | Socket.IO |
| Database | MongoDB, Mongoose |
| Caching | Redis |
| API Gateway | Express.js, HTTP Proxy Middleware |
| AI Integration | Anthropic Claude API (Optional) |
| Containerization | Docker, Docker Compose |
| Development Environment | Visual Studio Code |

## 🏗️ System Architecture

The application follows a microservices-based architecture in which different services handle specific responsibilities.

**1. Frontend Service**

Built using React.js, the frontend provides the interactive dashboard, global globe visualization, city statistics, incident information, and chat interface.

**2. API Gateway**

The gateway acts as the central communication layer between the frontend and backend services. It forwards API requests to the appropriate service and handles WebSocket proxying.

**3. Data Service**

The data service manages city information, generates simulated live metrics, identifies abnormal conditions, manages incidents, and provides REST APIs.

**4. Chat Service**

The chat service processes user questions using live city information. It supports rule-based responses and optional Anthropic Claude API integration for more flexible AI-generated answers.

**5. Database and Cache Layer**

MongoDB is used for incident storage, while Redis caches city information to support faster data retrieval. The data service also provides in-memory fallbacks when these services are unavailable.

## 🔄 Application Workflow

1. The data service generates updated city metrics.
2. The latest information is stored in Redis or the in-memory cache.
3. Socket.IO broadcasts city updates to connected frontend clients.
4. The React dashboard displays updated metrics and visualizations.
5. The system generates incidents when predefined thresholds are reached.
6. Incident information is stored in MongoDB when available.
7. Users can interact with the City Assistant to ask questions.
8. The chat service retrieves the latest city information and generates a response.

## 📊 Monitored Parameters

| Parameter | Description |
|---|---|
| Traffic | Measures traffic congestion levels. |
| Air Quality Index | Indicates the level of air pollution. |
| Grid Load | Monitors electricity grid utilization. |
| Transit Performance | Displays public transportation on-time percentage. |
| Temperature | Shows city temperature in Celsius. |

## 🌐 Cities Covered

| City | Country |
|---|---|
| Bengaluru | India |
| New York | United States |
| London | United Kingdom |
| Tokyo | Japan |
| Dubai | United Arab Emirates |
| Singapore | Singapore |
| Sydney | Australia |
| São Paulo | Brazil |
| Cape Town | South Africa |

## 📁 Project Structure

```text
global-ai-smart-city/
│
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── gateway/
│   ├── index.js
│   └── package.json
│
├── services/
│   ├── chat-service/
│   │   ├── index.js
│   │   └── package.json
│   │
│   └── data-service/
│       ├── index.js
│       └── package.json
│
├── docker-compose.yml
├── package.json
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

Make sure the following tools are installed:

- Node.js 20 or later
- npm
- Docker Desktop (optional)
- MongoDB (optional)
- Redis (optional)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/global-ai-smart-city.git
```

### 2. Navigate to the Project Directory

```bash
cd global-ai-smart-city
```

### 3. Install Dependencies

```bash
npm run install:all
```

### 4. Start the Application

```bash
npm run dev
```

The development command starts the data service, chat service, API gateway, and React frontend.

### 5. Open the Application

```text
http://localhost:5173
```

The frontend communicates with the backend through the API gateway.

## 🐳 Running with Docker

Docker Compose can start the application services along with MongoDB and Redis.

Run:

```bash
docker compose up
```

To stop the containers:

```bash
docker compose down
```

Access the application:

```text
http://localhost:5173
```

## 🔌 Service Ports

| Service | Port |
|---|---:|
| React Frontend | 5173 |
| API Gateway | 4000 |
| Data Service | 5001 |
| Chat Service | 5002 |
| Redis | 6379 |
| MongoDB | 27017 |

## 🔑 Optional AI Configuration

The project supports optional Anthropic Claude API integration for natural-language city-related responses.

Set the API key in your environment before starting the services:

```env
ANTHROPIC_API_KEY=your_anthropic_api_key
```

Without the API key, the City Assistant uses its built-in rule-based response system.

**Note:** Never upload your actual API key or other secret credentials to a public GitHub repository.

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check API gateway health. |
| GET | `/api/data/health` | Check data service and cache status. |
| GET | `/api/data/cities` | Retrieve all monitored cities. |
| GET | `/api/data/cities/:id` | Retrieve information about a specific city. |
| GET | `/api/data/incidents` | Retrieve recent incidents. |
| POST | `/api/chat/chat` | Send a question to the City Assistant. |

## 💡 Benefits of the Project

- Provides centralized visibility into multiple urban parameters.
- Makes city information easier to understand through interactive visualizations.
- Helps identify potentially critical environmental and infrastructure conditions.
- Demonstrates how independent backend services can communicate through an API gateway.
- Uses real-time communication to keep dashboard information updated.
- Demonstrates practical applications of caching, database integration, and AI-assisted interaction.
- Provides a foundation for integrating actual IoT sensors and external city data sources.

## 🚀 Future Enhancements

- Integrate real-time IoT sensor data instead of simulated metrics.
- Connect external weather and air quality APIs.
- Implement machine learning models for traffic and pollution prediction.
- Add advanced incident analytics and historical trend visualization.
- Introduce user authentication and role-based access.
- Develop automated recommendations for smart city management.
- Deploy the application using cloud infrastructure.

## ⚠️ Current Project Limitations

The current implementation generates simulated city metrics rather than collecting verified live data from physical sensors or external city APIs. Incident detection uses predefined threshold-based conditions. The AI integration is optional and requires an Anthropic API key.

## 👨‍💻 Developer

**Shaik Shane Rabbani**

Software Development | Full-Stack Development | AI-Based Applications

GitHub: https://github.com/RABBANI2006-wq

---

⭐ If you find this project interesting, consider giving the repository a star!

**Global AI Smart City Platform — Connecting Urban Data, Real-Time Monitoring, and Intelligent Assistance.**
